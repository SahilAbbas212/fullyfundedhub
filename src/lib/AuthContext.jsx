import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { supabase } from '@/api/supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(false); // No longer needed, kept for compatibility
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null); // No longer used, kept for compatibility

  const authRevision = useRef(0);

  useEffect(() => {
    // INITIAL_SESSION also fires on startup. Leave the auth callback before querying profiles.
    let timer;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Invalidate any pending profile request as soon as the session changes.
      authRevision.current++;
      if (!session?.user) {
        setUser(null);
        setIsAuthenticated(false);
      } else {
        setUser(previous => previous?.id === session.user.id ? previous : null);
      }
      setIsLoadingAuth(true);
      clearTimeout(timer);
      timer = setTimeout(checkUserAuth, 0);
    });

    return () => {
      authRevision.current++;
      clearTimeout(timer);
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const loadUserWithRole = async (authUser, revision) => {
    // Fetch the role from the profiles table
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authUser.id)
      .single();

    if (revision !== authRevision.current) return;
    if (error) console.error('Failed to load profile');

    setUser({
      ...authUser.user_metadata,
      id: authUser.id,
      email: authUser.email,
      role: profile?.role || 'user'
    });
    setIsAuthenticated(true);
  };

  const checkUserAuth = async () => {
    const revision = ++authRevision.current;
    try {
      setIsLoadingAuth(true);
      setAuthError(null);
      const { data: { session }, error } = await supabase.auth.getSession();

      if (revision !== authRevision.current) return;
      if (error) throw error;

      if (session?.user) {
        await loadUserWithRole(session.user, revision);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      if (revision !== authRevision.current) return;
      console.error('Auth check failed');
      setUser(null);
      setAuthError({ type: 'unknown', message: error.message });
      setIsAuthenticated(false);
    } finally {
      if (revision === authRevision.current) {
        setIsLoadingAuth(false);
        setAuthChecked(true);
      }
    }
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const register = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return checkUserAuth();
    setUser(null);
    setIsAuthenticated(false);
  };

  const navigateToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      authChecked,
      login,
      register,
      logout,
      navigateToLogin,
      checkUserAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};