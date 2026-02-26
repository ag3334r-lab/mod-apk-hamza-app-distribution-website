import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin, useIsStripeConfigured } from './hooks/useQueries';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import ProfileSetupModal from './components/ProfileSetupModal';
import StripeSetupModal from './components/StripeSetupModal';
import { useState, useEffect } from 'react';

function Layout() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched: profileFetched,
  } = useGetCallerUserProfile();

  const { data: isAdmin, isLoading: adminLoading, refetch: refetchAdmin } = useIsCallerAdmin();
  const { data: isStripeConfigured, isLoading: stripeLoading } = useIsStripeConfigured();

  const [showStripeSetup, setShowStripeSetup] = useState(false);

  // Refetch admin status when authentication changes
  useEffect(() => {
    if (isAuthenticated && !adminLoading) {
      refetchAdmin();
    }
  }, [isAuthenticated, adminLoading, refetchAdmin]);

  // Show profile setup modal only when authenticated, profile is fetched, and no profile exists
  const showProfileSetup =
    isAuthenticated && !profileLoading && profileFetched && userProfile === null;

  // Show Stripe setup for admin if not configured
  useEffect(() => {
    if (isAdmin && !stripeLoading && isStripeConfigured === false) {
      setShowStripeSetup(true);
    }
  }, [isAdmin, isStripeConfigured, stripeLoading]);

  // Show loading state during initialization
  if (isInitializing) {
    return (
      <div className="global-background">
        <div className="global-overlay" />
        <div className="flex min-h-screen items-center justify-center relative z-10">
          <div className="text-center bg-card/80 backdrop-blur-md p-8 rounded-lg shadow-xl">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-foreground font-medium">Initializing...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state while fetching user data after authentication
  if (isAuthenticated && (profileLoading || adminLoading)) {
    return (
      <div className="global-background">
        <div className="global-overlay" />
        <div className="flex min-h-screen items-center justify-center relative z-10">
          <div className="text-center bg-card/80 backdrop-blur-md p-8 rounded-lg shadow-xl">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-foreground font-medium">Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="global-background">
      <div className="global-overlay" />
      <div className="flex min-h-screen flex-col relative z-10">
        <Header isAdmin={isAdmin || false} />
        <main className="flex-1">
          <HomePage isAdmin={isAdmin || false} />
        </main>
        <Footer />
        {showProfileSetup && <ProfileSetupModal />}
        {showStripeSetup && (
          <StripeSetupModal isOpen={showStripeSetup} onClose={() => setShowStripeSetup(false)} />
        )}
        <Toaster />
      </div>
    </div>
  );
}

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Layout,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccess,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailure,
});

const routeTree = rootRoute.addChildren([indexRoute, paymentSuccessRoute, paymentFailureRoute]);

const router = createRouter({ routeTree });

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
