import { Language } from "../types";
import { apiClient } from "./api/client";

export interface User {
  id: string;
  name: string;
  mobileNumber: string;
  preferredWebsiteLanguage: Language;
  preferredAiLanguage: Language;
  district?: string;
  state?: string;
  createdAt: string;
}

// Temporary in-memory cache for the current user 
// so components don't have to refetch on every render.
let currentUserCache: User | null = null;

export const authService = {
  async signUp(data: {
    name: string;
    mobileNumber: string;
    password?: string;
    preferredWebsiteLanguage: Language;
    preferredAiLanguage: Language;
    district?: string;
    state?: string;
  }): Promise<User> {
    const user = await apiClient('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    currentUserCache = user;
    return user;
  },

  async logIn(mobileNumber: string, password?: string): Promise<User> {
    const user = await apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ mobileNumber, password })
    });
    currentUserCache = user;
    return user;
  },

  async fetchCurrentUser(): Promise<User | null> {
    try {
      const user = await apiClient('/auth/me');
      currentUserCache = user;
      return user;
    } catch (err) {
      currentUserCache = null;
      return null;
    }
  },

  getCurrentUser(): User | null {
    return currentUserCache;
  },

  async logOut(): Promise<void> {
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      currentUserCache = null;
    }
  }
};
