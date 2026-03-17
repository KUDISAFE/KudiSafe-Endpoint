import { useGetWallet, useGetTransactions, useGetVaults, useGetKyc } from "@workspace/api-client-react";
import { ArrowDownLeft, ArrowUpRight, Wallet, ShieldCheck, TrendingUp, CircleDollarSign, Users, AlertTriangle, Clock, Plus } from "lucide-react";
import { Link } from "wouter";

export function Dashboard() {
  const { data: wallet, isLoading: walletLoading } = useGetWallet();
  const { data: txData, isLoading: txLoading } = useGetTransactions({ page: 1, limit: 5 });
  const { data: vaults, isLoading: vaultsLoading } = useGetVaults();
  const { data: kyc, isLoading: kycLoading } = useGetKyc();

  if (walletLoading || txLoading || vaultsLoading || kycLoading) {
    return <div className="animate-pulse space-y-8">
      <div className="h-16 bg-card rounded-2xl" />
      <div className="h-40 bg-card rounded-3xl" />
      <div className="grid grid-cols-3 gap-6"><div className="h-32 bg-card rounded-2xl"/><div className="h-32 bg-card rounded-2xl"/><div className="h-32 bg-card rounded-2xl"/></div>
    </div>;
  }

  const activeVaults = vaults?.filter(v => v.isLocked).length || 0;
  const kycStatus = kyc?.status;

  return (
    <div className="space-y-6 pb-10">
      {/* KYC Banner — shown if not approved */}
      {kycStatus !== "approved" && (
        <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center gap-4 ${
          kycStatus === "pending"
            ? "bg-yellow-500/10 border-yellow-500/30"
            : kycStatus === "rejected"
            ? "bg-red-500/10 border-red-500/30"
            : "bg-orange-500/10 border-orange-500/30"
        }`}>
          <div className="flex items-start gap-4 flex-1">
            {kycStatus === "pending" ? (
              <Clock className="w-8 h-8 text-yellow-400 flex-shrink-0 mt-0.5" />
            ) : kycStatus === "rejected" ? (
              <AlertTriangle className="w-8 h-8 text-red-400 flex-shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-8 h-8 text-orange-400 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className={`font-bold text-base ${kycStatus === "pending" ? "text-yellow-400" : kycStatus === "rejected" ? "text-red-400" : "text-orange-400"}`}>
                {kycStatus === "pending" ? "KYC Under Review" : kycStatus === "rejected" ? "KYC Rejected — Resubmit Required" : "Complete KYC Verification to Unlock Withdrawals"}
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5">
                {kycStatus === "pending"
                  ? "Your documents are being reviewed. Withdrawals will be enabled once approved."
                  : kycStatus === "rejected"
                  ? `Reason: ${kyc?.rejectionReason || "Documents unclear"}. Please resubmit with valid documents.`
                  : "Upload your government-issued ID and a selfie. Takes less than 5 minutes."}
              </p>
            </div>
          </div>
          <Link href="/kyc"
            className={`px-5 py-2.5 font-bold rounded-xl text-sm flex items-center gap-2 flex-shrink-0 transition-all hover:-translate-y-0.5 ${
              kycStatus === "pending"
                ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30"
                : kycStatus === "rejected"
                ? "bg-red-500 text-white hover:bg-red-400"
                : "bg-orange-500 text-white hover:bg-orange-400"
            }`}>
            <ShieldCheck className="w-4 h-4" />
            {kycStatus === "pending" ? "View Status" : kycStatus === "rejected" ? "Resubmit KYC" : "Upload KYC Now"}
          </Link>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Overview</h1>
          <p className="text-muted-foreground mt-1">Welcome to your secure financial hub.</p>
        </div>
      </div>

      {/* Main balance + quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
            <Wallet className="w-48 h-48 text-primary" />
          </div>
          <p className="text-muted-foreground font-medium flex items-center gap-2">
            <CircleDollarSign className="w-5 h-5" /> Total Naira Balance
          </p>
          <h2 className="text-5xl font-display font-bold mt-2 text-white">₦{wallet?.nairaBalance?.toLocaleString() || '0.00'}</h2>
          
          <div className="flex items-center gap-6 mt-8">
            <Link href="/wallet" className="flex-1 py-3 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transition-all">
              <ArrowDownLeft className="w-5 h-5" /> Deposit
            </Link>
            <Link href="/wallet" className="flex-1 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all">
              <ArrowUpRight className="w-5 h-5" /> Withdraw
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl">
            <p className="text-muted-foreground text-sm font-medium">Crypto Assets</p>
            <div className="mt-4 space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="font-semibold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"/> BTC</span>
                <span className="font-display font-bold">{wallet?.btcBalance || '0.00000000'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"/> USDT</span>
                <span className="font-display font-bold">{wallet?.usdtBalance || '0.00'}</span>
              </div>
            </div>
          </div>
          
          <div className="glass-panel p-6 rounded-3xl bg-gradient-to-br from-card to-primary/5 border-primary/20">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-muted-foreground text-sm font-medium">Active Vaults</p>
                <h3 className="text-3xl font-display font-bold mt-1 text-primary">{activeVaults}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <Link href="/vaults/new" className="mt-4 block text-sm text-primary font-medium hover:underline">Create new vault →</Link>
          </div>
        </div>
      </div>

      {/* Quick Actions row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/kyc" className="p-5 glass-panel rounded-2xl flex flex-col items-center gap-3 text-center hover:border-primary/40 transition-colors group">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${kycStatus === 'approved' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'}`}>
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">KYC Verification</p>
            <p className={`text-xs mt-0.5 capitalize ${kycStatus === 'approved' ? 'text-green-400' : kycStatus === 'pending' ? 'text-yellow-400' : 'text-orange-400'}`}>
              {kycStatus || "Not started"}
            </p>
          </div>
        </Link>

        <Link href="/ajo/new" className="p-5 glass-panel rounded-2xl flex flex-col items-center gap-3 text-center hover:border-primary/40 transition-colors group">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Start Ajo Circle</p>
            <p className="text-xs text-muted-foreground mt-0.5">Host a group</p>
          </div>
        </Link>

        <Link href="/ajo" className="p-5 glass-panel rounded-2xl flex flex-col items-center gap-3 text-center hover:border-primary/40 transition-colors group">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Join Ajo Circle</p>
            <p className="text-xs text-muted-foreground mt-0.5">Browse groups</p>
          </div>
        </Link>

        <Link href="/vaults/new" className="p-5 glass-panel rounded-2xl flex flex-col items-center gap-3 text-center hover:border-primary/40 transition-colors group">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Create Vault</p>
            <p className="text-xs text-muted-foreground mt-0.5">Lock & earn 1%</p>
          </div>
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border/50 flex justify-between items-center">
          <h3 className="text-xl font-display font-bold">Recent Transactions</h3>
          <Link href="/transactions" className="text-sm text-primary hover:underline font-medium">View All</Link>
        </div>
        <div className="divide-y divide-border/50">
          {txData?.transactions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <p className="mb-2">No transactions yet.</p>
              <Link href="/wallet" className="text-primary text-sm font-medium hover:underline">Make your first deposit →</Link>
            </div>
          ) : (
            txData?.transactions.map(tx => (
              <div key={tx.id} className="p-4 px-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'deposit' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                    {tx.type === 'deposit' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium capitalize">{tx.type} • {tx.currency}</p>
                    <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-display font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-foreground'}`}>
                    {tx.type === 'deposit' ? '+' : '-'} {tx.amount.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase">{tx.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
