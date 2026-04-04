// Safe localStorage helper that handles sandboxed environments
// When the document is sandboxed without 'allow-same-origin', localStorage throws SecurityError

function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const testKey = '__storage_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export const safeLocalStorage = {
  isAvailable: isLocalStorageAvailable(),

  getItem(key: string): string | null {
    if (!this.isAvailable) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem(key: string, value: string): void {
    if (!this.isAvailable) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore errors
    }
  },

  removeItem(key: string): void {
    if (!this.isAvailable) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore errors
    }
  }
};
