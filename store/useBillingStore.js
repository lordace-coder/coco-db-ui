import { create } from 'zustand';
import { billingApi } from '@/lib/api';

const useBillingStore = create((set) => ({
  // State
  plans: [],
  currentPlan: null,
  loading: false,
  checkoutLoading: false,
  error: null,

  // Fetch public plans list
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

  // Fetch user's current subscription from backend
  fetchCurrentPlan: async () => {
    try {
      const plan = await billingApi.getCurrentPlan();
      set({ currentPlan: plan });
      return plan;
    } catch (error) {
      // Non-fatal — user may not be logged in
      console.warn('Could not fetch current plan:', error.message);
    }
  },

  // Get Lemon Squeezy checkout URL and redirect the user
  checkout: async (tier) => {
    set({ checkoutLoading: true, error: null });
    try {
      const response = await billingApi.getCheckoutUrl(tier);
      set({ checkoutLoading: false });
      return response; // { checkout_url, tier }
    } catch (error) {
      set({ error: error.message, checkoutLoading: false });
      throw error;
    }
  },

  reset: () => set({ plans: [], currentPlan: null, loading: false, checkoutLoading: false, error: null }),
}));

export default useBillingStore;
