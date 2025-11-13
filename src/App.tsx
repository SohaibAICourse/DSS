import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Auth from "./pages/Auth";
import Setup from "./pages/Setup";
import Dashboard from "./pages/Dashboard";
import { ClientLayout } from "./components/layouts/ClientLayout";
import { AdminLayout } from "./components/layouts/AdminLayout";
import PersonalDetails from "./pages/client/PersonalDetailsLovable";
import ReflectionQuestions from "./pages/client/PersonalDetails";
import IndicatorsManagement from "./pages/admin/IndicatorsManagement";
import LifeStagesManagement from "./pages/admin/LifeStagesManagement";
import AttributionFormsManagement from "./pages/admin/AttributionFormsManagement";
import RolesManagement from "./pages/admin/RolesManagement";
import NotFound from "./pages/NotFound";
// New Dashboard Components
import RolesDashboard from "./pages/admin/RolesDashboard";
import LifeStageManagement from "./pages/admin/LifeStageManagement";
import IndicatorManagement from "./pages/admin/IndicatorManagement";
import LifeStageDetailsManagement from "./pages/admin/LifeStageDetailsManagement";
import DetailedIndicatorManagement from "./pages/admin/DetailedIndicatorManagement";
import ResetPassword from "./pages/ResetPassword";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/auth" replace />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/setup" element={<Setup />} />
            <Route path="/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />

            {/* Client Routes */}
            <Route path="/client/personal-details" element={<ClientLayout><PersonalDetails /></ClientLayout>} />
            <Route path="/client/reflection-questions" element={<ClientLayout><ReflectionQuestions /></ClientLayout>} />
            <Route path="/client/reflection-summary" element={<ClientLayout><div className="text-center py-12 text-muted-foreground">Reflection Summary - Coming Soon</div></ClientLayout>} />
            <Route path="/client/attribution-form" element={<ClientLayout><div className="text-center py-12 text-muted-foreground">Attribution Form - Coming Soon</div></ClientLayout>} />
            <Route path="/client/balance-planner" element={<ClientLayout><div className="text-center py-12 text-muted-foreground">Balance Planner - Coming Soon</div></ClientLayout>} />

            {/* Admin Routes */}
            <Route path="/admin/indicators" element={<AdminLayout><IndicatorManagement /></AdminLayout>} />
            <Route path="/admin/forms/person" element={<AdminLayout><div className="text-center py-12 text-muted-foreground">Person Forms - Coming Soon</div></AdminLayout>} />
            <Route path="/admin/forms/reflection-summary" element={<AdminLayout><div className="text-center py-12 text-muted-foreground">Reflection Summary - Coming Soon</div></AdminLayout>} />
            <Route path="/admin/forms/attribution" element={<AdminLayout><AttributionFormsManagement /></AdminLayout>} />
            <Route path="/admin/forms/range-output" element={<AdminLayout><div className="text-center py-12 text-muted-foreground">Range Output - Coming Soon</div></AdminLayout>} />
            <Route path="/admin/data/life-stage" element={<AdminLayout><LifeStageManagement /></AdminLayout>} />
            <Route path="/admin/data/life-stage-details" element={<AdminLayout><LifeStageDetailsManagement /></AdminLayout>} />
            <Route path="/admin/data/indicator" element={<AdminLayout><div className="text-center py-12 text-muted-foreground">Indicator Data - Coming Soon</div></AdminLayout>} />
            <Route path="/admin/data/detailed-indicator" element={<AdminLayout><DetailedIndicatorManagement /></AdminLayout>} />
            <Route path="/admin/profiles/roles" element={<AdminLayout><RolesDashboard /></AdminLayout>} />
            <Route path="/admin/profiles/users" element={<AdminLayout><RolesManagement /></AdminLayout>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
