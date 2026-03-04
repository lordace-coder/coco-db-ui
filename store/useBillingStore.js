import { create } from 'zustand';
import { billingApi } from '@/lib/api';

const useBillingStore = create((set, get) => ({
  // State
  plans: [],
  loading: false,
  error: null,

  // Actions
  setPlans: (plans) => set({ plans }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Fetch plans
  fetchPlans: async () => {
    set({ loading: true, error: null });
    try {
      const response = await billingApi.getPlans();
      const plans = response.plans || response || [];
      set({ plans, loading: false });
      return plans;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Upgrade plan
  upgrade: async (tier, redirectUrl) => {
    set({ loading: true, error: null });
    try {
      const response = await billingApi.upgrade(tier, redirectUrl);
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Verify payment
  verifyPayment: async (reference) => {
    set({ loading: true, error: null });
    try {
      const response = await billingApi.verifyPayment(reference);
      set({ loading: false });
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Clear all state
  reset: () => set({
    plans: [],
    loading: false,
    error: null,
  }),
}));

export default useBillingStore;
