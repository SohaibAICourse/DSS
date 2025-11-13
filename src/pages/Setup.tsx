import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2 } from "lucide-react";
import logo from "@/assets/logo.png";

const Setup = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const setupDefaultUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("setup-default-users");

      if (error) {
        throw error;
      }

      setSuccess(true);
      toast({
        title: "Success!",
        description: "Default users have been created successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create default users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/20 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center mb-4">
            <img src={logo} alt="OBIR Logo" className="h-20 object-contain" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">Initial Setup</CardTitle>
          <CardDescription className="text-base">
            Create default admin and client accounts for the system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {success ? (
            <div className="text-center space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">Setup Complete!</h3>
                <p className="text-sm text-muted-foreground">
                  Default users have been created:
                </p>
                <div className="text-sm space-y-1 mt-4 p-4 bg-muted/50 rounded-lg">
                  <p className="font-medium">Admin Account:</p>
                  <p className="text-muted-foreground">Username: admin / Password: admin</p>
                  <p className="font-medium mt-3">Client Account:</p>
                  <p className="text-muted-foreground">Username: client / Password: client</p>
                </div>
              </div>
              <Button onClick={() => (window.location.href = "/auth")} className="w-full">
                Go to Login
              </Button>
            </div>
          ) : (
            <>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>This will create the following default accounts:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Admin user (username: admin, password: admin)</li>
                  <li>Client user (username: client, password: client)</li>
                </ul>
                <p className="mt-4 text-xs">
                  Note: These are test accounts. Change passwords immediately in production.
                </p>
              </div>
              <Button
                onClick={setupDefaultUsers}
                disabled={loading}
                className="w-full h-11"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Default Users
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Setup;
