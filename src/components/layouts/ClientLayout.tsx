import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { User, FileQuestion, FileText, FileCheck, Calendar, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

import logo from "@/assets/logo.png";

const clientMenuItems = [
  /*{ title: "Personal Details", icon: User, path: "/client/personal-details" },*/
    { title: "Application Form", icon: FileQuestion, path: "/client/reflection-questions" },
  { title: "Day to Day Balance Planner", icon: Calendar, path: "/client/balance-planner" },
  /*{ title: "Reflection Summary", icon: FileText, path: "/client/reflection-summary" },
  { title: "Attribution Form", icon: FileCheck, path: "/client/attribution-form" },*/
  
];

export const ClientLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, userRole, loading, signOut } = useAuth();
  const displayName = (user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "Client") as string;
  const nameForSeed = displayName?.includes("@") ? displayName.split("@")[0] : displayName;
  const avatarUrl = (user?.user_metadata?.avatar_url as string) || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(nameForSeed)}`;

  const clientLogoSrc = (import.meta.env.VITE_CLIENT_LOGO_URL as string) || logo;

  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user || userRole !== "client") {
    return <Navigate to="/auth" replace />;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar className="border-r">
          <SidebarHeader className="border-b p-4">
            <div className="flex items-center gap-3">
              <img src={clientLogoSrc} alt="Client Logo" className="h-10 w-10 object-contain" />
              <div>
                <h2 className="font-bold text-lg text-primary">OBIR</h2>
                <p className="text-xs text-muted-foreground">Client Portal</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Client Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {clientMenuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        onClick={() => navigate(item.path)}
                        className="w-full"
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t p-4">
            <Button
              variant="outline"
              onClick={signOut}
              className="w-full justify-start"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b flex items-center justify-between px-6 bg-gradient-to-r from-background via-secondary/20 to-transparent dark:from-background dark:via-secondary/30">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <span className="font-semibold text-foreground whitespace-nowrap">Disability Support Services</span>
              <img src={clientLogoSrc} alt="Client Logo" className="h-[2.4rem] w-auto object-contain" />
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-sm font-medium">{nameForSeed}</span>
                <span className="text-xs text-muted-foreground capitalize">{userRole}</span>
              </div>
              <Avatar className="h-9 w-9">
                <AvatarImage src={avatarUrl} alt={displayName} />
                <AvatarFallback>{nameForSeed?.[0]?.toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
