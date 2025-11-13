import { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: string | null; // "admin" | "client"
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

type AuthMode = "backend" | "supabase" | null;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const { toast } = useToast();

  // Helper: map backend user.roleId to role string
  const deriveRoleFromBackend = (roleId: number | null | undefined): string | null => {
    if (roleId === 1) return "admin";
    if (roleId === 13) return "client";
    return roleId ? "client" : null;
  };

  // Bootstrapping auth from either backend localStorage or Supabase
  useEffect(() => {
    const raw = localStorage.getItem("obir_user");
    if (raw) {
      // Backend-auth mode: hydrate from localStorage
      try {
        const b = JSON.parse(raw);
        const roleStr = deriveRoleFromBackend(
          Number(b?.roleId ?? b?.RoleID ?? b?.roleID)
        );
        // Build a minimal user-like object to keep existing UI working
        const fakeUser: any = {
          id: `backend:${b?.id ?? b?.userId ?? b?.UserID ?? b?.username ?? "unknown"}`,
          email: b?.email || b?.EmailAddress || undefined,
          user_metadata: {
            full_name:
              b?.fullName ||
              [b?.firstName, b?.lastName].filter(Boolean).join(" ") ||
              b?.username || "",
            name: b?.username || "",
            avatar_url: null,
          },
        };
        setAuthMode("backend");
        setUser(fakeUser as User);
        setSession(null);
        setUserRole(roleStr);
        setLoading(false);
        return; // Do not set up Supabase listeners
      } catch (e) {
        // fall-through to Supabase if parsing fails
      }
    }

    // Supabase-auth mode
    setAuthMode("supabase");

    // Set up auth state listener FIRST
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        setTimeout(() => {
          fetchUserRole(session.user.id);
        }, 0);
      } else {
        setUserRole(null);
      }
    });

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserRole(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserRole = async (userId: string) => {
    // Only relevant for Supabase mode
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (!error && data) {
      setUserRole(data.role);
    } else {
      setUserRole(null);
    }
    setLoading(false);
  };

  const signIn = async (username: string, password: string) => {
    try {
      setLoading(true);
      // Legacy Supabase email mapping (kept for compatibility where used)
      const email = `${username}@obir.local`;

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        toast({
          title: "Login Failed",
          description: "Invalid username or password",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      toast({
        title: "Success",
        description: "Logged in successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    // Always clear backend session if present
    const hadBackend = !!localStorage.getItem("obir_user");
    localStorage.removeItem("obir_user");

    if (authMode === "backend" || hadBackend) {
      // Clear local state and finish
      setUser(null);
      setUserRole(null);
      setSession(null);
      toast({ title: "Success", description: "Logged out successfully" });
      return;
    }

    // Supabase sign-out
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Success", description: "Logged out successfully" });
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, userRole, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
