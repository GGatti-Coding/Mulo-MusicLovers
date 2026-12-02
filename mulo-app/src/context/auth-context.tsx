// Holds the signed-in user and the sign in, sign up and sign out functions.
import { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { AppUser } from '@/types';

type AuthContextType = {
  user: AppUser | null;
  isLoading: boolean;
  // These return an error message, or null when it worked
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, username: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Turn a Supabase session into our own simple user object
function toAppUser(session: Session | null): AppUser | null {
  if (!session) {
    return null;
  }
  return { id: session.user.id, email: session.user.email ?? '' };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if the phone already has a saved login
    supabase.auth.getSession().then(({ data }) => {
      setUser(toAppUser(data.session));
      setIsLoading(false);
    });

    // Update the user whenever someone signs in or out
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(toAppUser(session));
    });

    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  }

  async function signUp(email: string, password: string, username: string) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      // The username is saved to the profiles table by the database trigger
      options: { data: { username } },
    });
    return error ? error.message : null;
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}