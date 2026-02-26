import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import Storage "blob-storage/Storage";
import Stripe "stripe/stripe";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import OutCall "http-outcalls/outcall";

actor {
  // Integrate blob storage and authorization
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = { name : Text };
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Get caller's user profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    verifyUser(caller);
    userProfiles.get(caller);
  };

  // Get specific user's profile
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    verifyAccess(caller, user);
    userProfiles.get(user);
  };

  // Save caller's user profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    verifyUser(caller);
    userProfiles.add(caller, profile);
  };

  // App Metadata Type
  type App = {
    id : Text;
    name : Text;
    description : Text;
    uploadDate : Int;
    image : Storage.ExternalBlob;
    apkFile : Storage.ExternalBlob;
    price : Float;
  };

  let apps = Map.empty<Text, App>();

  public type AppInput = {
    name : Text;
    description : Text;
    image : Storage.ExternalBlob;
    apkFile : Storage.ExternalBlob;
    price : Float; // Price in PKR
  };

  public type PublicApp = {
    id : Text;
    name : Text;
    description : Text;
    uploadDate : Int;
    image : Storage.ExternalBlob;
    apkFile : Storage.ExternalBlob;
    price : Float;
  };

  // Add new app (admin only)
  public shared ({ caller }) func addApp(appInput : AppInput) : async PublicApp {
    verifyAdmin(caller);

    let id = Time.now().toText();
    let app = {
      id;
      name = appInput.name;
      description = appInput.description;
      uploadDate = Time.now();
      image = appInput.image;
      apkFile = appInput.apkFile;
      price = appInput.price;
    };

    apps.add(id, app);
    toPublicApp(app);
  };

  // Edit existing app (admin only)
  public shared ({ caller }) func editApp(id : Text, appInput : AppInput) : async PublicApp {
    verifyAdmin(caller);

    let existingApp = getExistingApp(id);

    let updatedApp : App = {
      id;
      name = appInput.name;
      description = appInput.description;
      uploadDate = existingApp.uploadDate;
      image = appInput.image;
      apkFile = appInput.apkFile;
      price = appInput.price;
    };

    apps.add(id, updatedApp);
    toPublicApp(updatedApp);
  };

  // Delete app (admin only)
  public shared ({ caller }) func deleteApp(id : Text) : async () {
    verifyAdmin(caller);
    verifyAppExists(id);
    apps.remove(id);
  };

  // Get all apps (public)
  public query func getAllApps() : async [PublicApp] {
    apps.values().toArray().map(toPublicApp);
  };

  // Get single app by ID (public)
  public query func getApp(id : Text) : async PublicApp {
    toPublicApp(getExistingApp(id));
  };

  // Search apps by name or description (public)
  public query func searchApps(searchQuery : Text) : async [PublicApp] {
    let results = apps.values().toArray().filter(
      func(app) {
        app.name.toLower().contains(#text(searchQuery.toLower())) or
        app.description.toLower().contains(#text(searchQuery.toLower()));
      }
    );
    results.map(toPublicApp);
  };

  // Stripe Integration
  var stripeConfig : ?Stripe.StripeConfiguration = null;

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    verifyAdmin(caller);
    stripeConfig := ?config;
  };

  func getStripeConfig() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  // Payment Method Types
  public type PaymentMethod = {
    #stripe;
    #jazzCash;
    #easyPaisa;
  };

  public type PaymentStatus = {
    #pending;
    #approved;
    #rejected;
  };

  public type PaymentInput = {
    appId : Text;
    method : PaymentMethod;
    amount : Float;
    confirmationFile : ?Storage.ExternalBlob;
  };

  public type Payment = {
    id : Text;
    appId : Text;
    user : Principal;
    method : PaymentMethod;
    amount : Float;
    createdAt : Int;
    status : PaymentStatus;
    confirmationFile : ?Storage.ExternalBlob;
    verificationTime : ?Int;
  };

  // Payment Admin Settings Types
  public type AdminPaymentSettings = {
    jazzCashNumber : Text;
    easyPaisaNumber : Text;
  };

  var adminPaymentSettings : AdminPaymentSettings = {
    jazzCashNumber = "";
    easyPaisaNumber = "";
  };

  // Set Admin Payment Settings
  public shared ({ caller }) func setAdminPaymentSettings(settings : AdminPaymentSettings) : async () {
    verifyAdmin(caller);
    adminPaymentSettings := settings;
  };

  // Get Admin Payment Settings
  public query ({ caller }) func getAdminPaymentSettings() : async AdminPaymentSettings {
    verifyAdmin(caller);
    adminPaymentSettings;
  };

  // Get Success URL
  public query func getSuccessUrl() : async Text {
    "https://modapkhamza.com/success";
  };

  // Get Payment Instructions for Users (public - anyone can view before purchasing)
  public query func getPaymentInstructions(method : PaymentMethod) : async Text {
    switch (method) {
      case (#jazzCash) {
        "JazzCash Number: " # adminPaymentSettings.jazzCashNumber;
      };
      case (#easyPaisa) {
        "EasyPaisa Number: " # adminPaymentSettings.easyPaisaNumber;
      };
      case (#stripe) {
        "Stripe payments are processed automatically.";
      };
    };
  };

  // Create Payment
  let payments = Map.empty<Text, Payment>();

  public shared ({ caller }) func createPayment(paymentInput : PaymentInput) : async Payment {
    verifyUser(caller);

    let app = getExistingApp(paymentInput.appId);

    let payment : Payment = {
      id = Time.now().toText();
      appId = paymentInput.appId;
      user = caller;
      method = paymentInput.method;
      amount = paymentInput.amount;
      createdAt = Time.now();
      status = #pending; // Always initialized to pending
      confirmationFile = paymentInput.confirmationFile;
      verificationTime = null;
    };

    payments.add(payment.id, payment);
    payment;
  };

  // Update Payment (Admin Only)
  public shared ({ caller }) func updatePayment(paymentId : Text, status : PaymentStatus) : async Payment {
    verifyAdmin(caller);

    // Check if the payment exists before attempting to update it
    let currentPayment = getExistingPayment(paymentId);

    let updatedPayment : Payment = {
      currentPayment with
      status = status;
      verificationTime = ?Time.now(); // Actual verification time set here
    };

    payments.add(paymentId, updatedPayment);
    updatedPayment;
  };

  // Get User Payments - FIXED: Now requires authorization
  public query ({ caller }) func getUserPayments(user : Principal) : async [Payment] {
    // Users can only view their own payments, admins can view any user's payments
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own payments");
    };
    payments.values().toArray().filter(func(payment) { payment.user == user });
  };

  // Get Pending Payments (Admin Only)
  public query ({ caller }) func getPendingPayments() : async [Payment] {
    verifyAdmin(caller);
    filterPayments(#pending);
  };

  // Get Approved Payments (Admin Only)
  public query ({ caller }) func getApprovedPayments() : async [Payment] {
    verifyAdmin(caller);
    filterPayments(#approved);
  };

  // Get Rejected Payments (Admin Only)
  public query ({ caller }) func getRejectedPayments() : async [Payment] {
    verifyAdmin(caller);
    filterPayments(#rejected);
  };

  // Helper Functions
  func filterPayments(status : PaymentStatus) : [Payment] {
    payments.values().toArray().filter(func(payment) { payment.status == status });
  };

  func verifyAccess(caller : Principal, user : Principal) {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Access denied");
    };
  };

  func verifyUser(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: User access required");
    };
  };

  func verifyAdmin(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Admin access required");
    };
  };

  func verifyAppExists(id : Text) {
    if (not apps.containsKey(id)) {
      Runtime.trap("App not found");
    };
  };

  func getExistingApp(id : Text) : App {
    switch (apps.get(id)) {
      case (null) { Runtime.trap("App not found") };
      case (?app) { app };
    };
  };

  func getExistingPayment(id : Text) : Payment {
    switch (payments.get(id)) {
      case (null) { Runtime.trap("Payment not found") };
      case (?payment) { payment };
    };
  };

  func toPublicApp(app : App) : PublicApp {
    {
      id = app.id;
      name = app.name;
      description = app.description;
      uploadDate = app.uploadDate;
      image = app.image;
      apkFile = app.apkFile;
      price = app.price;
    };
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    verifyUser(caller);
    await Stripe.createCheckoutSession(getStripeConfig(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    verifyUser(caller);
    await Stripe.getSessionStatus(getStripeConfig(), sessionId, transform);
  };
};
