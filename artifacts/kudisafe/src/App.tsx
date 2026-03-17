import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

// Setup fetch interceptor early
import { setupFetchInterceptor } from "./lib/api";
setupFetchInterceptor();

// Imports
import { AuthPage } from "./pages/auth";
import { AppLayout } from "./components/layout";
import { Dashboard } from "./pages/dashboard";
import { WalletPage } from "./pages/wallet";
import { VaultsPage, VaultDetailPage, NewVaultPage } from "./pages/vaults";
import { TransactionsPage } from "./pages/transactions";
import { FilesPage } from "./pages/files";
import { KycPage } from "./pages/kyc";
import { AjoCirclesPage, AjoDetailPage, CreateAjoPage } from "./pages/ajo";
import { ReferralsPage } from "./pages/referrals";
import { ProfilePage } from "./pages/profile";
import { AdminDashboard, AdminUsersPage, AdminKycPage } from "./pages/admin";

const queryClient = new QueryClient();

function NotFound() {
  return <div className="min-h-screen flex items-center justify-center bg-background text-foreground"><h1 className="text-2xl font-bold">404 Not Found</h1></div>;
}

// Ensure theme defaults to dark
function ThemeInit() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
  return null;
}

function Router() {
  const [location] = useLocation();
  const isAdminRoute = location.startsWith("/admin") && location !== "/admin/login";

  return (
    <Switch>
      {/* Auth Routes */}
      <Route path="/login"><AuthPage mode="login" /></Route>
      <Route path="/register"><AuthPage mode="register" /></Route>
      <Route path="/admin/login"><AuthPage mode="login" isAdmin={true} /></Route>

      {/* User Routes */}
      <Route path="/dashboard"><AppLayout><Dashboard /></AppLayout></Route>
      <Route path="/wallet"><AppLayout><WalletPage /></AppLayout></Route>
      <Route path="/transactions"><AppLayout><TransactionsPage /></AppLayout></Route>
      
      <Route path="/vaults"><AppLayout><VaultsPage /></AppLayout></Route>
      <Route path="/vaults/new"><AppLayout><NewVaultPage /></AppLayout></Route>
      <Route path="/vaults/:id">{params => <AppLayout><VaultDetailPage params={params} /></AppLayout>}</Route>
      
      <Route path="/files"><AppLayout><FilesPage /></AppLayout></Route>
      <Route path="/kyc"><AppLayout><KycPage /></AppLayout></Route>
      
      <Route path="/ajo"><AppLayout><AjoCirclesPage /></AppLayout></Route>
      <Route path="/ajo/new"><AppLayout><CreateAjoPage /></AppLayout></Route>
      <Route path="/ajo/:id">{params => <AppLayout><AjoDetailPage params={params} /></AppLayout>}</Route>
      
      <Route path="/referrals"><AppLayout><ReferralsPage /></AppLayout></Route>
      <Route path="/profile"><AppLayout><ProfilePage /></AppLayout></Route>

      {/* Admin Routes */}
      <Route path="/admin/dashboard"><AppLayout isAdmin><AdminDashboard /></AppLayout></Route>
      <Route path="/admin/users"><AppLayout isAdmin><AdminUsersPage /></AppLayout></Route>
      <Route path="/admin/kyc"><AppLayout isAdmin><AdminKycPage /></AppLayout></Route>
      <Route path="/admin/transactions"><AppLayout isAdmin><TransactionsPage /></AppLayout></Route>

      {/* Default Redirect to login if root */}
      <Route path="/">
        {() => {
          window.location.href = '/login';
          return null;
        }}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeInit />
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
