import { Middleware } from "@reduxjs/toolkit";
import { setCredentials, setTokens as setTokensAction, updateAdmin, logout, AdminUser } from "../slices/authSlice";
import { setTokens } from "@/lib/api";

export const AUTH_STORAGE_KEY = "ng_admin_auth";

export interface AuthStoreState {
  auth: { admin: AdminUser | null; accessToken: string | null; refreshToken: string | null };
}

/** 
 * Keeps lib/api.ts's token holder and localStorage in sync with the auth slice. 
 * Every branch that changes admin/token state re-persists the full snapshot.
 */
export const authSyncMiddleware: Middleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (setCredentials.match(action)) {
    const { admin, accessToken } = action.payload;
    setTokens({ accessToken, refreshToken: null });
    // the refresh token is never stored in the browser (it is an httpOnly cookie)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ admin, accessToken }));
    if (typeof document !== "undefined" && accessToken) {
      document.cookie = `ng_admin_token=${encodeURIComponent(accessToken)}; path=/; max-age=604800; SameSite=Lax`;
    }
  }

  if (setTokensAction.match(action)) {
    setTokens({ accessToken: action.payload.accessToken, refreshToken: null });
    const { admin } = (storeApi.getState() as AuthStoreState).auth;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ admin, accessToken: action.payload.accessToken }));
    if (typeof document !== "undefined" && action.payload.accessToken) {
      document.cookie = `ng_admin_token=${encodeURIComponent(action.payload.accessToken)}; path=/; max-age=604800; SameSite=Lax`;
    }
  }

  if (updateAdmin.match(action)) {
    const { admin, accessToken } = (storeApi.getState() as AuthStoreState).auth;
    if (admin) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ admin, accessToken }));
  }

  if (logout.match(action)) {
    setTokens({ accessToken: null, refreshToken: null });
    localStorage.removeItem(AUTH_STORAGE_KEY);
    if (typeof document !== "undefined") {
      document.cookie = "ng_admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
    }
  }

  return result;
};
