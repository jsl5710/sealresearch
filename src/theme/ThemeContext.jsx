import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

/*
 * Admin gate for the budget page and the private grants pipeline.
 *
 * SECURITY NOTE: this is client-side auth. The password lives in JS the browser
 * can read, so it is bypassable via DevTools. It only hides admin screens from
 * casual visitors; the budget data itself sits in a private repo behind a token.
 * For real access control, wrap the site with Cloudflare Access or Auth0 (Phase 2).
 *
 * Change the admin password by editing ADMIN_PASSWORD below. To rotate it
 * without redeploying, use the URL escape hatch: ?admin=<password>
 */
const ADMIN_PASSWORD = 'SEAL2026'; // Change to rotate. Also override via ?admin=<value>
const STORAGE_ADMIN = 'seal_admin';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_ADMIN) === 'true') setIsAdmin(true);
    } catch { /* storage disabled */ }
    if (new URLSearchParams(window.location.search).get('admin') === ADMIN_PASSWORD) {
      setIsAdmin(true);
      try { localStorage.setItem(STORAGE_ADMIN, 'true'); } catch {}
    }
  }, []);

  const login = useCallback((password) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      try { localStorage.setItem(STORAGE_ADMIN, 'true'); } catch {}
      return true;
    }
    return false;
  }, []);

  const logout = useCallback(() => {
    setIsAdmin(false);
    try { localStorage.removeItem(STORAGE_ADMIN); } catch {}
  }, []);

  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  return (
    <ThemeContext.Provider value={{ isAdmin, login, logout, loginOpen, openLogin, closeLogin }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
