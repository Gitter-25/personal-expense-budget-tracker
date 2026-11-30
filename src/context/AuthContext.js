import { createContext, useContext, useEffect, useState } from "react";
import { loginUser } from "../storage/userStorage";
import { createSession, restoreSession, clearSession } from "../storage/sessionStorage";

const AuthContext = createContext(null);

// Shares the current account and session actions with all screens.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restores the saved session when the app opens.
  async function loadSession() {
    setLoading(true);
    setError(null);
    try {
      setUser(await restoreSession());
    } catch (error) {
      setError(error.message || "Unable to restore session.");
    } finally {
      setLoading(false);
    }
  }

  // Restore the session on initial mount.
  useEffect(() => { loadSession(); }, []);

  // Verifies credentials, saves the session and updates the current user.
  async function signIn(email, password) {
    const account = await loginUser(email, password);
    await createSession(account.id);
    setUser(account);
  }

  // Clears the saved session and returns to guest navigation.
  async function signOut() {
    await clearSession();
    setUser(null);
  }

  // Expose session state and actions to child screens.
  return <AuthContext.Provider value={{ user, loading, error, loadSession, signIn, signOut }}>
    {children}
  </AuthContext.Provider>;
}

// Reads the shared authentication context.
export function useAuth() {
  return useContext(AuthContext);
}
