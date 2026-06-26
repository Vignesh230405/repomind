import { create } from 'zustand';

// Global auth state — persists across page navigations
// Zustand is simpler than Redux for this flat state structure
const useAuthStore = create((set) => ({
  // The logged-in user object from /api/me
  user: null,
  // Whether we've finished checking if the user is logged in
  isLoading: true,

  // Called after successful GitHub OAuth redirect
  setUser: (user) => set({ user, isLoading: false }),

  // Called when auth check completes with no user
  setLoading: (isLoading) => set({ isLoading }),

  // Clear user on logout
  logout: () => set({ user: null, isLoading: false }),
}));

export default useAuthStore;