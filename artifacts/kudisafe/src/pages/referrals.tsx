import { useGetMyReferral } from "@workspace/api-client-react";
import { Copy, Gift, Users, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export function ReferralsPage() {
  const { data, isLoading } = useGetMyReferral();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if(data?.referralCode) {
      navigator.clipboard.writeText(data.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Refer & Earn</h1>
        <p className="text-muted-foreground mt-1">Invite friends to KudiSafe and earn rewards.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-8 rounded-3xl border-primary/20 bg-gradient-to-br from-card to-primary/5 relative overflow-hidden">
          <Gift className="w-32 h-32 absolute -right-6 -bottom-6 text-primary opacity-10" />
          <p className="text-sm text-muted-foreground font-medium">Total Rewards Earned</p>
          <h2 className="text-5xl font-display font-bold text-white mt-2">₦{data?.referralReward.toLocaleString() || '0'}</h2>
          
          <div className="mt-8 space-y-2">
            <p className="text-sm text-white font-medium">Your Invite Code</p>
            <div className="flex gap-2">
              <div className="flex-1 bg-input border border-border rounded-xl px-4 py-3 font-mono font-bold text-lg tracking-wider text-primary select-all">
                {data?.referralCode}
              </div>
              <button onClick={handleCopy} className="px-5 bg-primary text-primary-foreground rounded-xl font-bold flex items-center justify-center hover:bg-primary/90 transition-colors">
                {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-3xl">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Referrals</p>
              <h3 className="text-3xl font-display font-bold text-white">{data?.referralCount || 0}</h3>
            </div>
          </div>

          <h4 className="font-bold text-sm mb-4 text-muted-foreground uppercase tracking-wider">Referred Users</h4>
          <div className="space-y-3">
            {data?.referrals?.length === 0 ? (
              <p className="text-sm text-muted-foreground">You haven't referred anyone yet.</p>
            ) : (
              data?.referrals?.map(user => (
                <div key={user.id} className="p-3 bg-input rounded-xl border border-border flex justify-between items-center">
                  <span className="font-medium text-sm text-white">{user.firstName} {user.lastName}</span>
                  <span className="text-xs text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
