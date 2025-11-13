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
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { FileText, Database, LogOut, ChevronRight, LayoutDashboard, GraduationCap, UserCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import logo from "@/assets/logo.png";
import { useState } from "react";

const adminMenuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    items: [
      { title: "Overview", path: "/dashboard" },
    ],
  },
  {
    title: "Application",
    icon: GraduationCap,
    items: [
      { title: "Pre school", path: "/admin/application/pre-school" },
      { title: "Primary Intermediate", path: "/admin/application/primary-intermediate" },
      { title: "High School", path: "/admin/application/high-school" },
      { title: "Leaving school", path: "/admin/application/leaving-school" },
      { title: "Parents stepping back", path: "/admin/application/parents-stepping-back" },
      { title: "Adulthood", path: "/admin/application/adulthood" },
      { title: "Approaching Retirement", path: "/admin/application/approaching-retirement" },
    ],
  },
  {
    title: "Forms",
    icon: FileText,
    items: [
      { title: "Personal Details", path: "/admin/forms/personal-details" },
      { title: "Reflection Summary", path: "/admin/forms/reflection-summary" },
      { title: "Attribution Form", path: "/admin/forms/attribution" },
      { title: "Range Indicator", path: "/admin/forms/range-indicator" },
    ],
  },
  {
    title: "Profiles",
    icon: UserCircle,
    items: [
      { title: "Roles", path: "/admin/profiles/roles" },
      { title: "Users", path: "/admin/profiles/users" },
    ],
  },
  {
    title: "Configurations",
    icon: Settings,
    items: [
      { title: "Life stage", path: "/admin/data/life-stage" },
      { title: "Indicators", path: "/admin/indicators" },
      { title: "Life stage Details", path: "/admin/data/life-stage-details" },
      { title: "Detailed Indicators", path: "/admin/data/detailed-indicator" },
    ],
  },
];

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, userRole, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [openGroups, setOpenGroups] = useState<string[]>(["Dashboard", "Application", "Forms", "Profiles", "Configurations"]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user || userRole !== "admin") {
    return <Navigate to="/auth" replace />;
  }

  const toggleGroup = (title: string) => {
    setOpenGroups((prev) =>
      prev.includes(title) ? prev.filter((g) => g !== title) : [...prev, title]
    );
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <Sidebar className="border-r">
          <SidebarHeader className="border-b p-4">
            <div className="flex items-center gap-3">
              <img src={logo} alt="OBIR" className="h-10 w-10 object-contain" />
              <div>
                <h2 className="font-bold text-lg text-primary">OBIR</h2>
                <p className="text-xs text-muted-foreground">Admin Dashboard</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Admin Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {adminMenuItems.map((item) => (
                    <Collapsible
                      key={item.title}
                      open={openGroups.includes(item.title)}
                      onOpenChange={() => toggleGroup(item.title)}
                    >
                      <SidebarMenuItem>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton className="w-full">
                            <item.icon className="h-4 w-4" />
                            <span>{item.title}</span>
                            <ChevronRight
                              className={`ml-auto h-4 w-4 transition-transform ${
                                openGroups.includes(item.title) ? "rotate-90" : ""
                              }`}
                            />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {item.items.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  onClick={() => navigate(subItem.path)}
                                >
                                  {subItem.title}
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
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
          <header className="h-16 border-b flex items-center px-6 bg-card">
            <SidebarTrigger />
            <div className="ml-4">
              <h1 className="text-xl font-semibold text-foreground">Admin Dashboard</h1>
            </div>
          </header>

          <main className="flex-1 p-6 overflow-auto bg-muted/30">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
