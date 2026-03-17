import { useAdminGetAnalytics, useAdminGetUsers, useAdminGetKycList, useAdminReviewKyc, useAdminFreezeUser } from "@workspace/api-client-react";
import { Users, Activity, Vault, DollarSign, ShieldAlert, Check, X, Lock, Unlock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AdminDashboard() {
  const { data } = useAdminGetAnalytics();

  if(!data) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Admin Platform Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Users", value: data.totalUsers, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Total Revenue", value: `₦${data.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "Total Vaults", value: data.totalVaults, icon: Vault, color: "text-purple-400", bg: "bg-purple-500/10" },
          { label: "Pending KYC", value: data.pendingKyc, icon: ShieldAlert, color: "text-yellow-400", bg: "bg-yellow-500/10" },
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-6 rounded-3xl flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
              <h3 className="text-2xl font-display font-bold text-white mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { data, refetch } = useAdminGetUsers({ page: 1, limit: 50 });
  const freezeMutation = useAdminFreezeUser();
  const { toast } = useToast();

  const handleToggleFreeze = async (id: number, currentStatus: boolean) => {
    try {
      await freezeMutation.mutateAsync({ id, data: { isActive: !currentStatus } });
      toast({ title: "Updated", description: "User status changed." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">User Management</h1>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-card/50 text-muted-foreground border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Balances</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data?.users.map(u => (
                <tr key={u.id} className="hover:bg-white/5">
                  <td className="px-6 py-4">
                    <p className="font-bold text-white">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-muted-foreground">ID: {u.id}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p>{u.email}</p>
                    <p className="text-xs text-muted-foreground">{u.phone}</p>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    <p>₦{u.nairaBalance.toLocaleString()}</p>
                    <p className="text-muted-foreground">BTC: {u.btcBalance}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase mr-2 ${u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {u.isActive ? 'Active' : 'Frozen'}
                    </span>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${u.kycStatus === 'approved' ? 'bg-blue-500/20 text-blue-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      KYC: {u.kycStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleToggleFreeze(u.id, u.isActive)} className="p-2 bg-input rounded-lg hover:bg-white/10 transition-colors">
                      {u.isActive ? <Lock className="w-4 h-4 text-red-400" /> : <Unlock className="w-4 h-4 text-green-400" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminKycPage() {
  const { data, refetch } = useAdminGetKycList({ status: "pending" });
  const mutation = useAdminReviewKyc();
  const { toast } = useToast();

  const handleReview = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await mutation.mutateAsync({ id, data: { status, rejectionReason: status === 'rejected' ? 'Document unclear' : null } });
      toast({ title: "Reviewed", description: `KYC marked as ${status}.` });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">KYC Review Queue</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {data?.length === 0 && <p className="text-muted-foreground p-8 glass-panel rounded-3xl text-center">No pending KYC submissions.</p>}
        
        {data?.map(record => (
          <div key={record.id} className="glass-panel p-6 rounded-3xl flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg text-white">{record.fullName || `${record.userFirstName} ${record.userLastName}`}</h3>
              <p className="text-sm text-muted-foreground">{record.userEmail}</p>
              <div className="mt-4 flex gap-4">
                 <a href={record.idDocumentUrl||'#'} target="_blank" className="text-primary text-sm hover:underline">View ID ({record.idType})</a>
                 <a href={record.selfieUrl||'#'} target="_blank" className="text-primary text-sm hover:underline">View Selfie</a>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleReview(record.id, 'rejected')} className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl font-bold flex items-center gap-2">
                <X className="w-4 h-4" /> Reject
              </button>
              <button onClick={() => handleReview(record.id, 'approved')} className="px-4 py-2 bg-green-500/10 text-green-400 hover:bg-green-500/20 rounded-xl font-bold flex items-center gap-2">
                <Check className="w-4 h-4" /> Approve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
