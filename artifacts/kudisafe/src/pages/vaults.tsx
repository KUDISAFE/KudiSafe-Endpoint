import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetVaults, useCreateVault, useGetVault, useDepositToVault, useWithdrawFromVault } from "@workspace/api-client-react";
import { Vault as VaultIcon, Plus, Lock, Unlock, ArrowRight, Shield } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export function VaultsPage() {
  const { data: vaults, isLoading } = useGetVaults();

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Secure Vaults</h1>
          <p className="text-muted-foreground mt-1">Lock funds or files safely. Build disciplined savings.</p>
        </div>
        <Link href="/vaults/new" className="px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl flex items-center gap-2 hover:shadow-lg hover:-translate-y-0.5 transition-all w-fit">
          <Plus className="w-5 h-5" /> New Vault
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-card rounded-3xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vaults?.map(vault => (
            <Link key={vault.id} href={`/vaults/${vault.id}`} className="block group">
              <div className="glass-panel p-6 rounded-3xl h-full border hover:border-primary/50 hover:shadow-primary/10 transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Shield className="w-32 h-32" />
                </div>
                <div className="flex justify-between items-start mb-4 relative">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    <VaultIcon className="w-6 h-6" />
                  </div>
                  <div className={`px-3 py-1 text-xs font-bold rounded-full flex items-center gap-1 ${vault.isLocked ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                    {vault.isLocked ? <Lock className="w-3 h-3"/> : <Unlock className="w-3 h-3"/>}
                    {vault.isLocked ? 'Locked' : 'Unlocked'}
                  </div>
                </div>
                <h3 className="text-xl font-bold font-display text-white relative">{vault.name}</h3>
                <p className="text-sm text-muted-foreground capitalize mb-6 relative">{vault.type} Vault</p>
                
                <div className="space-y-2 relative">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Balance</span>
                    <span className="font-bold text-white">₦{vault.balance.toLocaleString()}</span>
                  </div>
                  <div className="h-2 w-full bg-input rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" 
                      style={{ width: `${Math.min((vault.balance / vault.targetAmount) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{((vault.balance / vault.targetAmount) * 100).toFixed(1)}%</span>
                    <span>Target: ₦{vault.targetAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {vaults?.length === 0 && (
             <div className="col-span-full py-20 text-center glass-panel rounded-3xl">
                <VaultIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-white">No Vaults Found</h3>
                <p className="text-muted-foreground mt-2 max-w-sm mx-auto">Create your first secure vault to start saving money or storing sensitive files safely.</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}

export function VaultDetailPage({ params }: { params: { id: string } }) {
  const { data: vault, refetch } = useGetVault(Number(params.id));
  const depMutation = useDepositToVault();
  const witMutation = useWithdrawFromVault();
  const { toast } = useToast();
  const [amount, setAmount] = useState("");

  if (!vault) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  const handleTransaction = async (type: 'deposit'|'withdraw') => {
    try {
      if (type === 'deposit') {
        await depMutation.mutateAsync({ id: vault.id, data: { amount: Number(amount) } });
        toast({ title: "Deposited", description: "Funds added to vault." });
      } else {
        await witMutation.mutateAsync({ id: vault.id, data: { amount: Number(amount) } });
        toast({ title: "Withdrawn", description: "Funds returned to wallet." });
      }
      setAmount("");
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <Link href="/vaults" className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 w-fit">
        <ArrowRight className="w-4 h-4 rotate-180" /> Back to Vaults
      </Link>
      
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none">
          <Shield className="w-64 h-64" />
        </div>
        
        <div className="flex justify-between items-start mb-8 relative">
          <div>
            <h1 className="text-4xl font-display font-bold text-white">{vault.name}</h1>
            <p className="text-muted-foreground mt-1 text-lg">{vault.description || "Secure storage"}</p>
          </div>
          <div className={`px-4 py-2 rounded-full flex items-center gap-2 font-bold ${vault.isLocked ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
            {vault.isLocked ? <Lock className="w-4 h-4"/> : <Unlock className="w-4 h-4"/>}
            {vault.isLocked ? 'LOCKED' : 'UNLOCKED'}
          </div>
        </div>

        {vault.isLocked && vault.lockUntil && (
          <div className="mb-8 p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-center gap-4 relative">
            <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-red-400/80 font-medium">Unlocks In</p>
              <p className="text-xl font-bold text-red-400">{formatDistanceToNow(new Date(vault.lockUntil))}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6 mb-8 relative">
          <div className="p-6 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Current Balance</p>
            <h3 className="text-3xl font-display font-bold text-white mt-1">₦{vault.balance.toLocaleString()}</h3>
          </div>
          <div className="p-6 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Target Amount</p>
            <h3 className="text-3xl font-display font-bold text-white mt-1">₦{vault.targetAmount.toLocaleString()}</h3>
          </div>
        </div>

        <div className="space-y-4 relative max-w-md">
          <h4 className="font-bold text-lg">Manage Funds</h4>
          <div className="flex gap-4">
            <input 
              type="number" 
              value={amount} 
              onChange={(e)=>setAmount(e.target.value)} 
              placeholder="Amount" 
              className="flex-1 px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" 
            />
          </div>
          <div className="flex gap-4">
            <button onClick={() => handleTransaction('deposit')} disabled={!amount || depMutation.isPending} className="flex-1 py-3 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 transition-all hover:-translate-y-0.5">
              {depMutation.isPending ? "Depositing..." : "Deposit"}
            </button>
            <button onClick={() => handleTransaction('withdraw')} disabled={!amount || vault.isLocked || witMutation.isPending} title={vault.isLocked ? "Vault is locked" : ""} className="flex-1 py-3 bg-white/10 text-white font-bold rounded-xl disabled:opacity-50 transition-all hover:bg-white/20">
              {witMutation.isPending ? "Processing..." : "Withdraw"}
            </button>
          </div>
          {vault.isLocked && <p className="text-xs text-red-400 mt-2 text-center">Withdrawals are disabled while vault is locked.</p>}
        </div>
      </div>
    </div>
  );
}

export function NewVaultPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const mutation = useCreateVault();
  const [formData, setFormData] = useState({
    name: "", type: "money", targetAmount: "", lockUntil: "", currency: "NGN", description: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutation.mutateAsync({ data: {
        ...formData,
        targetAmount: Number(formData.targetAmount),
        lockUntil: formData.lockUntil ? new Date(formData.lockUntil).toISOString() : null
      }});
      toast({ title: "Vault Created", description: "Your new secure vault is ready." });
      setLocation("/vaults");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Create New Vault</h1>
        <p className="text-muted-foreground mt-1">Set your goals and lock parameters.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground/80">Vault Name</label>
          <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="Vacation Fund" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">Target Amount (NGN)</label>
            <input required type="number" value={formData.targetAmount} onChange={e=>setFormData({...formData, targetAmount: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="1000000" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">Lock Until (Optional)</label>
            <input type="datetime-local" value={formData.lockUntil} onChange={e=>setFormData({...formData, lockUntil: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none [color-scheme:dark]" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground/80">Description</label>
          <textarea value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none min-h-[100px]" placeholder="What is this vault for?" />
        </div>

        <button type="submit" disabled={mutation.isPending} className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all">
          {mutation.isPending ? "Creating..." : "Create Secure Vault"}
        </button>
      </form>
    </div>
  );
}
