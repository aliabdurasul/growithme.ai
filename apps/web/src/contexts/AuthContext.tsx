import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getSession,
  getProfile,
  onAuthStateChange,
} from "../lib/auth";
import type { Profile } from "../lib/supabase";

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  session: any | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    try {
      setLoading(true);
      const session = await getSession();
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        const prof = await getProfile(session.user.id);
        setProfile(prof);
      } else {
        setProfile(null);
      }
    } catch (error) {
      console.error("Auth session load error:", error);
      setUser(null);
      setProfile(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();

    const { subscription } = onAuthStateChange((newSession: any) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);

      if (newSession?.user) {
        getProfile(newSession.user.id).then((prof) => setProfile(prof));
      } else {
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (email: string, password: string) => {
    const { signIn } = await import("../lib/auth");
    await signIn(email, password);
    await loadSession();
  };

  const handleSignUp = async (
    email: string,
    password: string,
    fullName?: string
  ) => {
    const { signUp } = await import("../lib/auth");
    await signUp(email, password, fullName);
    await loadSession();
  };

  const handleSignOut = async () => {
    const { signOut } = await import("../lib/auth");
    await signOut();
    setUser(null);
    setProfile(null);
    setSession(null);
  };

  const handleResetPassword = async (email: string) => {
    const { resetPassword } = await import("../lib/auth");
    await resetPassword(email);
  };

  const handleRefreshProfile = async () => {
    const { getProfile } = await import("../lib/auth");
    if (session?.user) {
      const prof = await getProfile(session.user.id);
      setProfile(prof);
    }
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        isAuthenticated,
        signIn: handleSignIn,
        signUp: handleSignUp,
        signOut: handleSignOut,
        resetPassword: handleResetPassword,
        refreshProfile: handleRefreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
