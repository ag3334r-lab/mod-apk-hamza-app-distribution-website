import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PublicApp {
    id: string;
    name: string;
    apkFile: ExternalBlob;
    description: string;
    image: ExternalBlob;
    price: number;
    uploadDate: bigint;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface AdminPaymentSettings {
    jazzCashNumber: string;
    easyPaisaNumber: string;
}
export interface Payment {
    id: string;
    status: PaymentStatus;
    method: PaymentMethod;
    confirmationFile?: ExternalBlob;
    appId: string;
    verificationTime?: bigint;
    createdAt: bigint;
    user: Principal;
    amount: number;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface PaymentInput {
    method: PaymentMethod;
    confirmationFile?: ExternalBlob;
    appId: string;
    amount: number;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface AppInput {
    name: string;
    apkFile: ExternalBlob;
    description: string;
    image: ExternalBlob;
    price: number;
}
export interface UserProfile {
    name: string;
}
export enum PaymentMethod {
    stripe = "stripe",
    easyPaisa = "easyPaisa",
    jazzCash = "jazzCash"
}
export enum PaymentStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addApp(appInput: AppInput): Promise<PublicApp>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createPayment(paymentInput: PaymentInput): Promise<Payment>;
    deleteApp(id: string): Promise<void>;
    editApp(id: string, appInput: AppInput): Promise<PublicApp>;
    getAdminPaymentSettings(): Promise<AdminPaymentSettings>;
    getAllApps(): Promise<Array<PublicApp>>;
    getApp(id: string): Promise<PublicApp>;
    getApprovedPayments(): Promise<Array<Payment>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPaymentInstructions(method: PaymentMethod): Promise<string>;
    getPendingPayments(): Promise<Array<Payment>>;
    getRejectedPayments(): Promise<Array<Payment>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getSuccessUrl(): Promise<string>;
    getUserPayments(user: Principal): Promise<Array<Payment>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchApps(searchQuery: string): Promise<Array<PublicApp>>;
    setAdminPaymentSettings(settings: AdminPaymentSettings): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updatePayment(paymentId: string, status: PaymentStatus): Promise<Payment>;
}
