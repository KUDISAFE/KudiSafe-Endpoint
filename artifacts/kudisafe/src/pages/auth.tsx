import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLoginUser, useRegisterUser, useAdminLogin } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Shield, ArrowRight, UserPlus, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AuthPage({ mode = "login", isAdmin = false }: { mode?: "login" | "register", isAdmin?: boolean }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    email: "", password: "", firstName: "", lastName: "", phone: "", referralCode: ""
  });

  const loginMutation = useLoginUser();
  const adminLoginMutation = useAdminLogin();
  const registerMutation = useRegisterUser();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let data;
      if (mode === "login") {
        if (isAdmin) {
          data = await adminLoginMutation.mutateAsync({ data: { email: formData.email, password: formData.password } });
        } else {
          data = await loginMutation.mutateAsync({ data: { email: formData.email, password: formData.password } });
        }
      } else {
        data = await registerMutation.mutateAsync({ data: formData });
      }

      localStorage.setItem("kudisafe_access", data.accessToken);
      localStorage.setItem("kudisafe_refresh", data.refreshToken);
      toast({ title: "Success", description: "Authentication successful." });
      setLocation(isAdmin ? "/admin/dashboard" : "/dashboard");
    } catch (error: any) {
      toast({ variant: "destructive", title: "Authentication Failed", description: error.message || "An error occurred." });
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending || adminLoginMutation.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      {/* Background Image & Overlay */}
      <div className="absolute inset-0 z-0">
        <img src={`${import.meta.env.BASE_URL}images/auth-bg.png`} alt="Abstract Background" className="w-full h-full object-cover opacity-30 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }} 
        animate={{ opacity: 1, scale: 1 }} 
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 glass-panel rounded-3xl z-10 relative"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-primary/20">
            <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="Logo" className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            {isAdmin ? "Admin Access" : mode === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isAdmin ? "Secure portal for KudiSafe administration" : mode === "login" ? "Enter your credentials to access your secure vault" : "Join the most secure fintech platform in Africa"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground/80">First Name</label>
                <input required name="firstName" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="John" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-foreground/80">Last Name</label>
                <input required name="lastName" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Doe" />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground/80">Email Address</label>
            <input required type="email" name="email" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="you@example.com" />
          </div>

          {mode === "register" && (
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground/80">Phone Number</label>
              <input required type="tel" name="phone" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="+234..." />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground/80">Password</label>
            <input required type="password" name="password" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="••••••••" />
          </div>

          {mode === "register" && (
            <div className="space-y-1">
              <label className="text-sm font-medium text-foreground/80">Referral Code (Optional)</label>
              <input name="referralCode" onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="KUDI-XXXX" />
            </div>
          )}

          <button 
            type="submit" 
            disabled={isPending}
            className="w-full py-3.5 px-4 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2 mt-6 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isPending ? "Processing..." : mode === "login" ? "Secure Login" : "Create Secure Account"}
            {!isPending && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {!isAdmin && (
          <p className="text-center text-sm text-muted-foreground mt-8">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <Link href={mode === "login" ? "/register" : "/login"} className="text-primary hover:underline font-semibold">
              {mode === "login" ? "Create one" : "Sign in"}
            </Link>
          </p>
        )}
      </motion.div>
    </div>
  );
}
