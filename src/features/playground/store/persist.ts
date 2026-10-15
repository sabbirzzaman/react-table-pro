import { createJSONStorage } from "zustand/middleware";

/** Every saved key starts with this, so they're easy to find (and clear) in devtools. */
export const STORAGE_PREFIX = "react-table-pro";

/**
 * localStorage that never throws — private mode, blocked storage, a full quota and
 * server rendering all just mean "nothing saved", never a crash.
 */
export const safeStorage = createJSONStorage(() => ({
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Quota exceeded or storage unavailable — keep working without saving.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Storage unavailable.
    }
  },
}));
