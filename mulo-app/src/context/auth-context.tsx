// Holds the signed-in user. Supabase sign-in gets added here later.
import { createContext, ReactNode, useContext, useState } from 'react';

import { AppUser } from '@/types';

type AuthContextType = {
  user: AppUser | null;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Placeholder state for now. The Supabase session check replaces this.
  const [user] = useState<AppUser | null>(null);
  const [isLoading] = useState(false);

  return (
    <AuthContext.Provider value={{ user, isLoading }}>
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