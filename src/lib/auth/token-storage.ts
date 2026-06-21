import { TOKEN_KEYS } from "@/lib/constants";

const isBrowser = typeof window !== "undefined";

export const tokenStorage = {
  getAccess(): string | null {
    if (!isBrowser) return null;
    return localStorage.getItem(TOKEN_KEYS.access);
  },

  getRefresh(): string | null {
    if (!isBrowser) return null;
    return localStorage.getItem(TOKEN_KEYS.refresh);
  },

  setTokens(access: string, refresh: string) {
    if (!isBrowser) return;
    localStorage.setItem(TOKEN_KEYS.access, access);
    localStorage.setItem(TOKEN_KEYS.refresh, refresh);
  },

  clear() {
    if (!isBrowser) return;
    localStorage.removeItem(TOKEN_KEYS.access);
    localStorage.removeItem(TOKEN_KEYS.refresh);
  },

  hasTokens(): boolean {
    return Boolean(this.getAccess() && this.getRefresh());
  },
};
