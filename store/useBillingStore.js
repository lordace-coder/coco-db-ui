import { create } from 'zustand';
import { billingApi } from '@/lib/api';

const useBillingStore = create((set, get) => ({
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

  // Get the full plan limits object for the user's current tier
  // Returns limits from the plans list, falling back to free defaults
  getCurrentPlanLimits: () => {
    const { plans, currentPlan } = get();
    const tier = currentPlan?.tier || 'free';
    const planData = plans.find(p => p.tier === tier);
    return planData?.limits || {
      max_databases: 5, max_storage_mb: 100, max_connections: 5,
      redis_instances: 1, redis_memory_mb: 25, redis_connections: 10,
      redis_persistence: false,
    };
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
