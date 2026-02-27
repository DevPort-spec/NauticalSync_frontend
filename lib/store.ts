// lib/store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// User interface matching backend response
interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  // Add other user fields as needed
}

// Store state interface
interface AppState {
  // Authentication state
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  
  // Actions
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  
  // Original state
  submissionCount: number;
  incrementCount: () => void;
}

// Create the store with persistence
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      submissionCount: 0,

      // Login action
      login: (user: User, token: string) => {
        // Store token in localStorage for API client
        if (typeof window !== 'undefined') {
          localStorage.setItem('authToken', token);
          localStorage.setItem('user', JSON.stringify(user));
        }
        
        set({
          user,
          token,
          isAuthenticated: true,
        });
      },

      // Logout action
      logout: () => {
        // Clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
        }
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      // Update user profile
      updateUser: (updatedUser: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          const newUser = { ...currentUser, ...updatedUser };
          
          // Update localStorage
          if (typeof window !== 'undefined') {
            localStorage.setItem('user', JSON.stringify(newUser));
          }
          
          set({ user: newUser });
        }
      },

      // Original action
      incrementCount: () =>
        set((state) => ({ submissionCount: state.submissionCount + 1 })),
    }),
    {
      name: 'nautical-sync-storage', // localStorage key
      partialize: (state) => ({
        // Only persist these fields
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        submissionCount: state.submissionCount,
      }),
    }
  )
);

// Selectors for easy access
export const selectUser = (state: AppState) => state.user;
export const selectIsAuthenticated = (state: AppState) => state.isAuthenticated;
export const selectToken = (state: AppState) => state.token;
