import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { 
  LayoutDashboard, Wallet, ArrowLeftRight, Vault, 
  FileText, ShieldCheck, Users, Link as LinkIcon, 
  Settings, LogOut, Menu, Activity, ShieldAlert
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const USER_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Wallet", href: "/wallet", icon: Wallet },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Vaults", href: "/vaults", icon: Vault },
  { label: "Files", href: "/files", icon: FileText },
  { label: "KYC", href: "/kyc", icon: ShieldCheck },
  { label: "Ajo Circles", href: "/ajo", icon: Users },
  { label: "Referrals", href: "/referrals", icon: LinkIcon },
  { label: "Profile", href: "/profile", icon: Settings },
];

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: Activity },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "KYC Review", href: "/admin/kyc", icon: ShieldAlert },
  { label: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
];

export function AppLayout({ children, isAdmin = false }: { children: React.ReactNode; isAdmin?: boolean }) {
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: user, isLoading } = useGetMe({ query: { retry: false } });

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;

  if (!user && location !== "/login" && location !== "/register" && location !== "/admin/login") {
    setLocation("/login");
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("kudisafe_access");
    localStorage.removeItem("kudisafe_refresh");
    setLocation(isAdmin ? "/admin/login" : "/login");
  };

  const navItems = isAdmin ? ADMIN_NAV : USER_NAV;

  return (
    <div className="flex min-h-screen bg-background overflow-hidden selection:bg-primary/30 selection:text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card/50 backdrop-blur-xl z-20">
        <div className="p-6 flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="KudiSafe Logo" className="w-10 h-10" />
          <span className="text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            KudiSafe <span className="text-primary">{isAdmin ? 'Admin' : ''}</span>
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold font-display">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="mt-2 w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors">
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile Header & Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card/80 backdrop-blur-lg z-30">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="Logo" className="w-8 h-8" />
            <span className="font-display font-bold">KudiSafe {isAdmin && <span className="text-primary">Admin</span>}</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-muted-foreground hover:text-foreground">
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute inset-x-0 top-[73px] bottom-0 bg-background/95 backdrop-blur-xl z-30 p-4 flex flex-col"
            >
              <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Link key={item.href} href={item.href} className={`flex items-center gap-4 p-4 rounded-xl text-lg ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`}>
                      <item.icon className="w-6 h-6" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <button onClick={handleLogout} className="mt-auto w-full flex items-center gap-4 p-4 text-lg text-red-400">
                <LogOut className="w-6 h-6" />
                Sign out
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-card/40 via-background to-background">
          <div className="max-w-6xl mx-auto h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
