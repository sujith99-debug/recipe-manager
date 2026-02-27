import create from "zustand";
import { v4 as uuid } from "uuid";
import { useFavoritesStore } from "../../hooks/useFavoritesStore";

export const useAuthStore = create((set) => ({
  // Current authenticated user object (null if not logged in)
  user: null,
  //  Authentication token (stored in sessionStorage for persistence across tabs)
  token: null,
  // Initialize auth state from sessionStorage/localStorage on app load
  init: () => {
    const token = sessionStorage.getItem("token");
    const raw = localStorage.getItem("user");
    set({ token, user: raw ? JSON.parse(raw) : null });
  },
  // Simple email/password login with hardcoded admin credentials
  login: (email, password) => {
    const ADMIN_EMAIL = "admin@recipebox.com";
    const ADMIN_PASSWORD = "Admin@123";
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Use email-based ID for persistent user identification
      const userId = `admin_${email.replace(/[^a-z0-9]/g, '')}`;
      const user = { id: userId, email, name: "Admin", role: "admin" };
      // Generate a unique token for the session and store user data in localStorage
      const token = uuid();
      sessionStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      // Update store state with authenticated user and token
      set({ user, token });
      return user;
    } else if (email && password) {
      // Use email-based ID for persistent user identification
      const userId = `guest_${email.replace(/[^a-z0-9]/g, '')}`;
      const user = { id: userId, email, name: email.split("@")[0], role: "guest" };
      const token = uuid();
      sessionStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      set({ user, token });
      return user;
    } else {
      throw new Error("Invalid email or password");
    }
  },
  // Clear user data and favorites on logout
  logout: () => {
    sessionStorage.removeItem("token");
    localStorage.removeItem("user");
    useFavoritesStore.getState().clearFavorites();
    set({ user: null, token: null });
  },
}));
