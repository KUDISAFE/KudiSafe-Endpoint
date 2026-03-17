import { useState } from "react";
import { useGetWallet, useInitiateDeposit, useVerifyDeposit, useWithdrawFunds, useGetCryptoDepositAddress } from "@workspace/api-client-react";
import { Wallet as WalletIcon, ArrowDownLeft, ArrowUpRight, Copy, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function WalletPage() {
  const { data: wallet, refetch } = useGetWallet();
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "crypto">("deposit");

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Wallet Management</h1>
        <p className="text-muted-foreground mt-1">Manage your funds and crypto assets securely.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-3xl bg-gradient-to-br from-card to-card border-l-4 border-l-primary">
          <p className="text-sm text-muted-foreground">Naira Balance</p>
          <h2 className="text-3xl font-display font-bold mt-1 text-white">₦{wallet?.nairaBalance.toLocaleString() || '0.00'}</h2>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-l-4 border-l-orange-500">
          <p className="text-sm text-muted-foreground">Bitcoin (BTC)</p>
          <h2 className="text-3xl font-display font-bold mt-1 text-white">{wallet?.btcBalance || '0.0000'}</h2>
        </div>
        <div className="glass-panel p-6 rounded-3xl border-l-4 border-l-green-500">
          <p className="text-sm text-muted-foreground">Tether (USDT)</p>
          <h2 className="text-3xl font-display font-bold mt-1 text-white">{wallet?.usdtBalance || '0.00'}</h2>
        </div>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="flex border-b border-border/50">
          {[
            { id: "deposit", label: "Deposit NGN", icon: ArrowDownLeft },
            { id: "withdraw", label: "Withdraw NGN", icon: ArrowUpRight },
            { id: "crypto", label: "Receive Crypto", icon: WalletIcon }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${activeTab === tab.id ? 'bg-primary/10 text-primary border-b-2 border-primary' : 'text-muted-foreground hover:bg-white/5'}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8">
          {activeTab === "deposit" && <DepositForm onSuccess={refetch} />}
          {activeTab === "withdraw" && <WithdrawForm onSuccess={refetch} balance={wallet?.nairaBalance || 0} />}
          {activeTab === "crypto" && <CryptoDeposit />}
        </div>
      </div>
    </div>
  );
}

function DepositForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const initMutation = useInitiateDeposit();
  const verifyMutation = useVerifyDeposit();
  const [amount, setAmount] = useState("");
  const [gateway, setGateway] = useState("paystack");
  const [verifyingRef, setVerifyingRef] = useState<string | null>(null);

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await initMutation.mutateAsync({ data: { amount: Number(amount), currency: "NGN", gateway } });
      window.open(res.paymentUrl, "_blank");
      setVerifyingRef(res.reference);
      toast({ title: "Payment Initiated", description: "Complete payment in the new tab, then verify here." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleVerify = async () => {
    if (!verifyingRef) return;
    try {
      await verifyMutation.mutateAsync({ data: { reference: verifyingRef } });
      toast({ title: "Success", description: "Deposit verified and wallet updated!" });
      setVerifyingRef(null);
      setAmount("");
      onSuccess();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Verification Failed", description: err.message });
    }
  };

  return (
    <form onSubmit={handleInitiate} className="max-w-md space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Amount (NGN)</label>
        <input required type="number" min="100" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="10000" />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Payment Gateway</label>
        <select value={gateway} onChange={e => setGateway(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none appearance-none">
          <option value="paystack">Paystack</option>
          <option value="flutterwave">Flutterwave</option>
        </select>
      </div>

      {!verifyingRef ? (
        <button type="submit" disabled={initMutation.isPending} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:shadow-lg hover:-translate-y-0.5 transition-all">
          {initMutation.isPending ? "Initiating..." : "Proceed to Payment"}
        </button>
      ) : (
        <div className="p-4 border border-primary/30 bg-primary/5 rounded-xl space-y-4">
          <p className="text-sm text-primary">Payment window opened. Click below once you've completed the payment.</p>
          <button type="button" onClick={handleVerify} disabled={verifyMutation.isPending} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl flex items-center justify-center gap-2">
            {verifyMutation.isPending ? "Verifying..." : "I have paid"}
          </button>
        </div>
      )}
    </form>
  );
}

function WithdrawForm({ onSuccess, balance }: { onSuccess: () => void, balance: number }) {
  const { toast } = useToast();
  const mutation = useWithdrawFunds();
  const [formData, setFormData] = useState({ amount: "", bankCode: "", accountNumber: "", accountName: "" });

  const amountNum = Number(formData.amount);
  const fee = amountNum * 0.02;
  const netAmount = amountNum - fee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amountNum > balance) return toast({ variant: "destructive", title: "Error", description: "Insufficient balance" });
    try {
      await mutation.mutateAsync({ data: { ...formData, amount: amountNum, currency: "NGN" } });
      toast({ title: "Success", description: "Withdrawal processed successfully." });
      setFormData({ amount: "", bankCode: "", accountNumber: "", accountName: "" });
      onSuccess();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium flex justify-between"><span>Amount (NGN)</span><span className="text-primary text-xs">Bal: ₦{balance.toLocaleString()}</span></label>
        <input required type="number" min="500" max={balance} value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="5000" />
        {amountNum > 0 && (
          <p className="text-xs text-muted-foreground">Fee (2%): ₦{fee.toLocaleString()} — You receive: <span className="text-white font-bold">₦{netAmount.toLocaleString()}</span></p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Bank Code</label>
          <input required value={formData.bankCode} onChange={e => setFormData({...formData, bankCode: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border outline-none" placeholder="058" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Account Number</label>
          <input required value={formData.accountNumber} onChange={e => setFormData({...formData, accountNumber: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border outline-none" placeholder="0123456789" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">Account Name</label>
        <input required value={formData.accountName} onChange={e => setFormData({...formData, accountName: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border outline-none" placeholder="John Doe" />
      </div>
      <button type="submit" disabled={mutation.isPending || amountNum > balance} className="w-full py-3 bg-white/10 text-white border border-white/20 hover:bg-white/20 font-bold rounded-xl disabled:opacity-50 transition-all">
        {mutation.isPending ? "Processing..." : "Withdraw Funds"}
      </button>
    </form>
  );
}

function CryptoDeposit() {
  const { toast } = useToast();
  const mutation = useGetCryptoDepositAddress();
  const [currency, setCurrency] = useState("BTC");
  const [addressData, setAddressData] = useState<{address: string, network: string} | null>(null);
  const [copied, setCopied] = useState(false);

  const generateAddress = async () => {
    try {
      const res = await mutation.mutateAsync({ data: { currency } });
      setAddressData(res);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleCopy = () => {
    if(addressData) {
      navigator.clipboard.writeText(addressData.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied!", description: "Address copied to clipboard." });
    }
  };

  return (
    <div className="max-w-md space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">Select Asset</label>
        <select value={currency} onChange={e => {setCurrency(e.target.value); setAddressData(null);}} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none appearance-none">
          <option value="BTC">Bitcoin (BTC)</option>
          <option value="USDT">Tether (USDT)</option>
        </select>
      </div>

      {!addressData ? (
        <button onClick={generateAddress} disabled={mutation.isPending} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all">
          {mutation.isPending ? "Generating..." : "Generate Deposit Address"}
        </button>
      ) : (
        <div className="p-6 border border-border bg-card rounded-2xl space-y-4 text-center">
          <p className="text-sm text-muted-foreground">Send only <strong className="text-white">{currency}</strong> on <strong className="text-white">{addressData.network}</strong> network to this address.</p>
          <div className="p-4 bg-input rounded-xl break-all font-mono text-sm border border-border/50 select-all">
            {addressData.address}
          </div>
          <button onClick={handleCopy} className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl flex items-center justify-center gap-2 transition-colors">
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Copy Address"}
          </button>
        </div>
      )}
    </div>
  );
}
