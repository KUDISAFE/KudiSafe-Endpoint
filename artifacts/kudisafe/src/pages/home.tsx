import { Link } from "wouter";
import { Shield, Vault, Users, FileText, TrendingUp, Zap, Lock, Star, ArrowRight, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";

export function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("kudisafe_access");
    if (token) setIsLoggedIn(true);
  }, []);

  const features = [
    { icon: Vault, title: "Secure Vault", desc: "Lock your money for goals. 1% interest after lock period. 3-month minimum." },
    { icon: Users, title: "Ajo Circles", desc: "Join trusted contribution groups. Auto-debit and auto-payout each cycle." },
    { icon: FileText, title: "File Vault", desc: "Store private documents securely with optional self-destruct timers." },
    { icon: Shield, title: "KYC Verified", desc: "Full identity verification to unlock withdrawals and all platform features." },
    { icon: TrendingUp, title: "Crypto Support", desc: "Deposit and hold BTC and USDT alongside your Naira balance." },
    { icon: Zap, title: "Instant Deposits", desc: "Fund your wallet via Paystack or Flutterwave in seconds." },
  ];

  const steps = [
    { n: "01", title: "Create Account", desc: "Sign up with your name, email, and phone number in under 2 minutes." },
    { n: "02", title: "Complete KYC", desc: "Upload your ID and selfie to verify your identity and unlock all features." },
    { n: "03", title: "Fund & Save", desc: "Deposit Naira or crypto, create vaults, join Ajo circles, and grow your savings." },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}images/logo-icon.png`} alt="KudiSafe" className="w-9 h-9" />
            <span className="text-xl font-bold text-white">KudiSafe</span>
          </div>
          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <Link href="/dashboard" className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-xl text-sm hover:shadow-lg hover:shadow-primary/20 transition-all">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="px-5 py-2 text-muted-foreground hover:text-white font-medium rounded-xl text-sm transition-colors">
                  Sign In
                </Link>
                <Link href="/register" className="px-5 py-2 bg-primary text-primary-foreground font-bold rounded-xl text-sm hover:shadow-lg hover:shadow-primary/20 transition-all">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(202,154,70,0.15),transparent)]" />
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary text-sm font-medium mb-8">
            <Lock className="w-4 h-4" /> Nigeria's Most Secure Financial Vault
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight mb-6">
            Save Smarter.<br />
            <span className="text-primary">Together.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            KudiSafe combines personal savings vaults, group contributions (Ajo), crypto wallets, 
            and secure file storage — all in one verified platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="px-8 py-4 bg-primary text-primary-foreground font-bold rounded-2xl text-lg flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all">
              Open Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl text-lg flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
              Sign In
            </Link>
          </div>

          <div className="flex items-center justify-center gap-8 mt-12 text-sm text-muted-foreground">
            {["No hidden fees", "2% withdrawal fee only", "Bank-grade security"].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Everything you need to grow wealth</h2>
            <p className="text-muted-foreground text-lg">Six powerful tools in one secure platform</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="p-6 bg-card border border-border rounded-2xl hover:border-primary/40 transition-colors group">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-card/30 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Get started in 3 steps</h2>
            <p className="text-muted-foreground text-lg">From signup to saving in minutes</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <div className="text-6xl font-bold text-primary/20 mb-4">{s.n}</div>
                <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KYC CTA */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="p-10 bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 rounded-3xl text-center">
            <Shield className="w-16 h-16 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">KYC Verification Required</h2>
            <p className="text-muted-foreground mb-6 text-lg max-w-xl mx-auto">
              To withdraw funds, join Ajo circles, and access all features — complete your KYC verification. 
              Upload your ID and selfie in under 5 minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register" className="px-8 py-4 bg-primary text-primary-foreground font-bold rounded-xl text-lg hover:shadow-xl hover:shadow-primary/30 transition-all">
                Create Account & Verify
              </Link>
              <Link href="/kyc" className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl text-lg hover:bg-white/10 transition-all">
                Already have an account? Upload KYC
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Ajo highlight */}
      <section className="py-24 px-6 bg-card/30 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm font-medium rounded-full mb-6">
                <Star className="w-4 h-4 fill-current" /> Community Savings
              </div>
              <h2 className="text-4xl font-bold text-white mb-4">Start or Join an Ajo Circle</h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                Ajo (thrift saving) is Nigeria's trusted group savings system. Create a circle, invite friends, 
                and everyone takes turns receiving the full pot. Auto-debit, auto-payout, and member ratings built in.
              </p>
              <ul className="space-y-3 mb-8">
                {["Set your contribution amount and frequency", "Members join and get assigned payout positions", "Auto-debit on schedule, auto-credit when it's your turn", "Rate and comment on all participants"].map(t => (
                  <li key={t} className="flex items-start gap-3 text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href={isLoggedIn ? "/ajo/new" : "/register"} className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl inline-flex items-center gap-2 hover:shadow-lg transition-all">
                <Users className="w-5 h-5" /> Start an Ajo Circle
              </Link>
            </div>
            <div className="space-y-4">
              <div className="p-6 bg-card border border-border rounded-2xl">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-white">Lagos Traders Club</h4>
                  <div className="flex items-center gap-1 text-yellow-400 text-sm"><Star className="w-4 h-4 fill-current" /> 4.8</div>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground mb-3">
                  <span>₦50,000 / month</span>
                  <span>10 members</span>
                </div>
                <div className="w-full bg-input rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full w-4/5" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">8 / 10 spots filled</p>
              </div>
              <div className="p-6 bg-card border border-border rounded-2xl">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-white">Abuja Women Circle</h4>
                  <div className="flex items-center gap-1 text-yellow-400 text-sm"><Star className="w-4 h-4 fill-current" /> 5.0</div>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground mb-3">
                  <span>₦20,000 / weekly</span>
                  <span>6 members</span>
                </div>
                <div className="w-full bg-input rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full w-full" />
                </div>
                <p className="text-xs text-muted-foreground mt-2">Circle active — next payout in 5 days</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to start saving securely?</h2>
          <p className="text-muted-foreground text-lg mb-8">Join thousands of Nigerians using KudiSafe to reach their financial goals.</p>
          <Link href="/register" className="px-10 py-4 bg-primary text-primary-foreground font-bold rounded-2xl text-lg inline-flex items-center gap-2 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all">
            Create Free Account <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 px-6 text-center text-muted-foreground text-sm">
        <p>© 2024 KudiSafe. Secure Nigerian Fintech Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
