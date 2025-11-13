import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/logo.png";
import loginIllustration from "@/assets/login-illustration.png";

const Auth = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [submittingReset, setSubmittingReset] = useState(false);
  const { toast } = useToast();
  const { loading, user, userRole } = useAuth();
  const navigate = useNavigate();

  // Temporary dev login (restored) — can be configured via env vars
  const DEV_AUTH_ENABLED = (import.meta.env.VITE_DEV_AUTH_ENABLED ?? '1') === '1';
  const DEV_ADMIN_USER = (import.meta.env.VITE_DEV_ADMIN_USER as string) || 'admin';
  const DEV_ADMIN_PASS = (import.meta.env.VITE_DEV_ADMIN_PASS as string) || 'admin';
  const DEV_CLIENT_USER = (import.meta.env.VITE_DEV_CLIENT_USER as string) || 'client';
  const DEV_CLIENT_PASS = (import.meta.env.VITE_DEV_CLIENT_PASS as string) || 'client';

  useEffect(() => {
    if (user && userRole) {
      if (userRole === "admin") {
        navigate("/dashboard");
      } else if (userRole === "client") {
        navigate("/client/personal-details");
      }
    }
  }, [user, userRole, navigate]);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = identifier.trim();
    if (!value) {
      toast({ title: "Email required", description: "Please enter your email address" });
      return;
    }
    try {
      setSubmittingReset(true);
      const res = await api.requestPasswordReset(value);
      if (res.success) {
        toast({ title: "Check your email", description: "If an account exists, a reset link has been sent." });
        setForgotOpen(false);
        setIdentifier("");
      } else {
        toast({ title: "Error", description: res.error || "Could not send reset link", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Could not send reset link", variant: "destructive" });
    } finally {
      setSubmittingReset(false);
    }
  };

  const tryDevLogin = (): boolean => {
    if (!DEV_AUTH_ENABLED) return false;
    const u = username.trim();
    const p = password;
    if (u === DEV_ADMIN_USER && p === DEV_ADMIN_PASS) {
      const devUser = { username: u, roleId: 1, fullName: 'Admin User', email: 'admin@obir.local' };
      localStorage.setItem('obir_user', JSON.stringify(devUser));
      toast({ title: 'Success', description: 'Signed in as Admin (temporary dev login)' });
      window.location.replace('/dashboard');
      return true;
    }
    if (u === DEV_CLIENT_USER && p === DEV_CLIENT_PASS) {
      const devUser = { username: u, roleId: 13, fullName: 'Client User', email: 'client@obir.local' };
      localStorage.setItem('obir_user', JSON.stringify(devUser));
      toast({ title: 'Success', description: 'Signed in as Client (temporary dev login)' });
      window.location.replace('/client/personal-details');
      return true;
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.login(username, password);
      if (res.success) {
        const payload: any = res.data;
        const user = payload?.user || payload;
        const roleId = user?.roleId;
        // Persist minimal session and hard reload so AuthProvider re-hydrates from localStorage
        localStorage.setItem('obir_user', JSON.stringify(user));
        if (roleId === 1) {
          window.location.replace('/dashboard');
        } else if (roleId === 13) {
          window.location.replace('/client/personal-details');
        } else {
          // Default fallback if role is not recognized
          window.location.replace('/client/personal-details');
        }
      } else {
        // Backend says no; allow temporary dev login only for known dev credentials
        if (!tryDevLogin()) {
          toast({ title: 'Login Failed', description: res.error || 'Invalid username or password', variant: 'destructive' });
        }
      }
    } catch (err) {
      // Network/backend error: allow temporary dev login
      if (!tryDevLogin()) {
        toast({ title: 'Login Failed', description: 'Invalid username or password', variant: 'destructive' });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/20 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-2">
            <img src={logo} alt="OBIR Logo" className="h-20 object-contain" />
          </div>
          <CardTitle className="text-3xl font-bold text-primary">Disability Support Services</CardTitle>
          <div className="flex justify-center my-4">
            <img src={loginIllustration} alt="Disability Support" className="w-48 h-auto object-contain" />
          </div>
          <CardDescription className="text-base">
            Login to access the Finance Allocation System
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Button type="submit" className="w-full h-11 text-base" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              <button type="button" onClick={() => setForgotOpen(true)} className="w-full text-center text-sm text-primary hover:underline">
                Forgot password?
              </button>
            </div>
            <div className="text-xs text-muted-foreground text-center mt-4 space-y-1">
              <p>Default Client: username "client" / password "client"</p>
              <p>Default Admin: username "admin" / password "admin"</p>
            </div>
          </form>
        </CardContent>

        <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset your password</DialogTitle>
              <DialogDescription>
                Enter the email address associated with your account. If it exists, we will send a reset link.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleRequestReset} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Email address</Label>
                <Input
                  id="identifier"
                  type="email"
                  placeholder="you@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setForgotOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submittingReset}>
                  {submittingReset ? 'Sending…' : 'Send reset link'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Card>
    </div>
  );
};

export default Auth;
