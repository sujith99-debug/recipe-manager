import { create } from "zustand";

export const useDarkModeStore = create((set) => ({
  isDark: false,
  // Initialize dark mode state from localStorage on app load
  init: () => {
    // Check localStorage for saved dark mode preference
    const stored = localStorage.getItem("darkMode");
    const isDark = stored ? JSON.parse(stored) : false;
    // Update store state and apply theme class to document
    set({ isDark });
    // Apply the theme class to the document root element based on the stored preference
    applyTheme(isDark);
  },

  // Toggle dark mode on/off and persist the new state to localStorage
  toggleDarkMode: () =>
    set((state) => {
      const newDarkMode = !state.isDark;
      localStorage.setItem("darkMode", JSON.stringify(newDarkMode));
      applyTheme(newDarkMode);
      return { isDark: newDarkMode };
    }),
}));

// Helper function to apply or remove the 'dark' class on the document root
function applyTheme(isDark) {
  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}
