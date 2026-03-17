import { useGetWallet, useGetTransactions, useGetVaults, useGetKyc } from "@workspace/api-client-react";
import { ArrowDownLeft, ArrowUpRight, Wallet, ShieldCheck, TrendingUp, CircleDollarSign } from "lucide-react";
import { Link } from "wouter";

export function Dashboard() {
  const { data: wallet, isLoading: walletLoading } = useGetWallet();
  const { data: txData, isLoading: txLoading } = useGetTransactions({ page: 1, limit: 5 });
  const { data: vaults, isLoading: vaultsLoading } = useGetVaults();
  const { data: kyc, isLoading: kycLoading } = useGetKyc();

  if (walletLoading || txLoading || vaultsLoading || kycLoading) {
    return <div className="animate-pulse space-y-8">
      <div className="h-40 bg-card rounded-3xl" />
      <div className="grid grid-cols-3 gap-6"><div className="h-32 bg-card rounded-2xl"/><div className="h-32 bg-card rounded-2xl"/><div className="h-32 bg-card rounded-2xl"/></div>
    </div>;
  }

  const activeVaults = vaults?.filter(v => v.isLocked).length || 0;

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Overview</h1>
          <p className="text-muted-foreground mt-1">Welcome to your secure financial hub.</p>
        </div>
        {kyc?.status !== "approved" && (
          <Link href="/kyc" className="px-4 py-2 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-xl flex items-center gap-2 text-sm font-medium hover:bg-yellow-500/20 transition-colors">
            <ShieldCheck className="w-4 h-4" />
            Complete KYC verification
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
            <Wallet className="w-48 h-48 text-primary" />
          </div>
          <p className="text-muted-foreground font-medium flex items-center gap-2">
            <CircleDollarSign className="w-5 h-5" /> Total Balance
          </p>
          <h2 className="text-5xl font-display font-bold mt-2 text-white">₦{wallet?.nairaBalance.toLocaleString() || '0.00'}</h2>
          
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
                <span className="font-display font-bold">{wallet?.btcBalance}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"/> USDT</span>
                <span className="font-display font-bold">{wallet?.usdtBalance}</span>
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

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-border/50 flex justify-between items-center">
          <h3 className="text-xl font-display font-bold">Recent Transactions</h3>
          <Link href="/transactions" className="text-sm text-primary hover:underline font-medium">View All</Link>
        </div>
        <div className="divide-y divide-border/50">
          {txData?.transactions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">No transactions yet.</div>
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
