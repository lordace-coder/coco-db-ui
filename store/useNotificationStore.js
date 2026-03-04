import { create } from 'zustand';
import { activityApi } from '@/lib/api';

const useNotificationStore = create((set, get) => ({
  // State
  notifications: [],
  unreadNotifications: [],
  loading: false,
  error: null,

  // Actions
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Fetch unread notifications
  fetchUnreadNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const response = await activityApi.getUnreadNotifications();
      const unread = response.notifications || response || [];
      set({ unreadNotifications: unread, loading: false });
      return unread;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch all notifications
  fetchNotifications: async () => {
    set({ loading: true, error: null });
    try {
      const response = await activityApi.getNotifications();
      const notifications = response.notifications || response || [];
      set({ notifications, loading: false });
      return notifications;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    set({ loading: true, error: null });
    try {
      await activityApi.markNotificationAsRead(notificationId);
      // Remove from unread list
      set((state) => ({
        unreadNotifications: state.unreadNotifications.filter(
          (n) => n.id !== notificationId
        ),
        loading: false,
      }));
      return true;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    set({ loading: true, error: null });
    try {
      const unread = get().unreadNotifications;
      await Promise.all(
        unread.map((n) => activityApi.markNotificationAsRead(n.id))
      );
      set({ unreadNotifications: [], loading: false });
      return true;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    set({ loading: true, error: null });
    try {
      await activityApi.deleteNotification(notificationId);
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== notificationId),
        unreadNotifications: state.unreadNotifications.filter(
          (n) => n.id !== notificationId
        ),
        loading: false,
      }));
      return true;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Clear all notifications
  clearAll: () =>
    set({
      notifications: [],
      unreadNotifications: [],
      loading: false,
      error: null,
    }),
}));

export default useNotificationStore;
