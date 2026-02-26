import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { PublicApp, AppInput, UserProfile, StripeConfiguration, ShoppingItem, AdminPaymentSettings, PaymentInput, Payment, PaymentStatus, PaymentMethod } from '../backend';
import { Principal } from '@icp-sdk/core/principal';
import { toast } from 'sonner';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

// Admin Check
export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      try {
        const result = await actor.isCallerAdmin();
        return result;
      } catch (error) {
        console.error('Admin check error:', error);
        return false;
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
}

// App Queries
export function useGetAllApps() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicApp[]>({
    queryKey: ['apps'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllApps();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetApp(id: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicApp>({
    queryKey: ['app', id],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getApp(id);
    },
    enabled: !!actor && !actorFetching && !!id,
  });
}

export function useSearchApps(searchQuery: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicApp[]>({
    queryKey: ['apps', 'search', searchQuery],
    queryFn: async () => {
      if (!actor) return [];
      if (!searchQuery.trim()) return [];
      return actor.searchApps(searchQuery);
    },
    enabled: !!actor && !actorFetching && !!searchQuery.trim(),
  });
}

// App Mutations
export function useAddApp() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appInput: AppInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addApp(appInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
      toast.success('App uploaded successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to upload app: ${error.message}`);
    },
  });
}

export function useEditApp() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, appInput }: { id: string; appInput: AppInput }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.editApp(id, appInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
      toast.success('App updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update app: ${error.message}`);
    },
  });
}

export function useDeleteApp() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteApp(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
      toast.success('App deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete app: ${error.message}`);
    },
  });
}

// Stripe Queries
export function useIsStripeConfigured() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['stripeConfigured'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSetStripeConfiguration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: StripeConfiguration) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setStripeConfiguration(config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stripeConfigured'] });
      toast.success('Stripe configured successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to configure Stripe: ${error.message}`);
    },
  });
}

export type CheckoutSession = {
  id: string;
  url: string;
};

export function useCreateCheckoutSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (items: ShoppingItem[]): Promise<CheckoutSession> => {
      if (!actor) throw new Error('Actor not available');
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const result = await actor.createCheckoutSession(items, successUrl, cancelUrl);
      const session = JSON.parse(result) as CheckoutSession;
      return session;
    },
    onError: (error: Error) => {
      toast.error(`Payment failed: ${error.message}`);
    },
  });
}

// Admin Payment Settings
export function useGetAdminPaymentSettings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<AdminPaymentSettings>({
    queryKey: ['adminPaymentSettings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAdminPaymentSettings();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSetAdminPaymentSettings() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: AdminPaymentSettings) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setAdminPaymentSettings(settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPaymentSettings'] });
      toast.success('Payment settings saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save payment settings: ${error.message}`);
    },
  });
}

// Payment Instructions (public)
export function useGetPaymentInstructions(method: PaymentMethod) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<string>({
    queryKey: ['paymentInstructions', method],
    queryFn: async () => {
      if (!actor) return '';
      return actor.getPaymentInstructions(method);
    },
    enabled: !!actor && !actorFetching,
  });
}

// Payment Mutations
export function useCreatePayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (paymentInput: PaymentInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPayment(paymentInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
      queryClient.invalidateQueries({ queryKey: ['pendingPayments'] });
      toast.success('Payment submitted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to submit payment: ${error.message}`);
    },
  });
}

export function useUpdatePayment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ paymentId, status }: { paymentId: string; status: PaymentStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updatePayment(paymentId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingPayments'] });
      queryClient.invalidateQueries({ queryKey: ['approvedPayments'] });
      queryClient.invalidateQueries({ queryKey: ['rejectedPayments'] });
      queryClient.invalidateQueries({ queryKey: ['userPayments'] });
      toast.success('Payment status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update payment: ${error.message}`);
    },
  });
}

// Payment Queries
export function useGetUserPayments(user?: Principal) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Payment[]>({
    queryKey: ['userPayments', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return [];
      return actor.getUserPayments(user);
    },
    enabled: !!actor && !actorFetching && !!user,
  });
}

export function useGetPendingPayments() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Payment[]>({
    queryKey: ['pendingPayments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingPayments();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetApprovedPayments() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Payment[]>({
    queryKey: ['approvedPayments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getApprovedPayments();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetRejectedPayments() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Payment[]>({
    queryKey: ['rejectedPayments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRejectedPayments();
    },
    enabled: !!actor && !actorFetching,
  });
}
