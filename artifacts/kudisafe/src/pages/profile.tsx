import { useState, useEffect } from "react";
import { useGetMe, useUpdateMe } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { User, ShieldCheck, Mail, Phone } from "lucide-react";

export function ProfilePage() {
  const { data: user, refetch } = useGetMe();
  const mutation = useUpdateMe();
  const { toast } = useToast();

  const [formData, setFormData] = useState({ firstName: "", lastName: "", phone: "" });

  useEffect(() => {
    if(user) setFormData({ firstName: user.firstName, lastName: user.lastName, phone: user.phone });
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutation.mutateAsync({ data: formData });
      toast({ title: "Success", description: "Profile updated." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Profile Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your personal information.</p>
      </div>

      <div className="glass-panel p-8 rounded-3xl flex items-center gap-6">
        <div className="w-24 h-24 bg-primary/20 text-primary rounded-full flex items-center justify-center text-3xl font-display font-bold border-4 border-primary/30">
          {user.firstName[0]}{user.lastName[0]}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">{user.firstName} {user.lastName}</h2>
          <div className="flex items-center gap-2 text-muted-foreground mt-1 text-sm">
            <Mail className="w-4 h-4" /> {user.email}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${user.kycStatus === 'approved' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
              KYC: {user.kycStatus.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-6">
        <h3 className="font-bold font-display text-lg mb-4">Edit Details</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">First Name</label>
            <input required value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Last Name</label>
            <input required value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Phone Number</label>
          <input required type="tel" value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" />
        </div>

        <button type="submit" disabled={mutation.isPending} className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
