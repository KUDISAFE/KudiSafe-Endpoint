import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useGetAjoCircles, useCreateAjoCircle, useGetAjoCircle, useJoinAjoCircle } from "@workspace/api-client-react";
import { Users, Plus, Star, ShieldCheck, ArrowRight, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AjoCirclesPage() {
  const { data: circles, isLoading } = useGetAjoCircles();

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Ajo Contribution Circles</h1>
          <p className="text-muted-foreground mt-1">Join trusted circles to save and access lump sums.</p>
        </div>
        <Link href="/ajo/new" className="px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl flex items-center gap-2 hover:shadow-lg hover:-translate-y-0.5 transition-all w-fit">
          <Plus className="w-5 h-5" /> Create Circle
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2].map(i => <div key={i} className="h-48 bg-card rounded-3xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {circles?.map(circle => (
            <Link key={circle.id} href={`/ajo/${circle.id}`} className="block group">
              <div className="glass-panel p-6 rounded-3xl h-full border hover:border-primary/50 transition-all relative">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-primary/10 rounded-xl text-primary">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full text-xs font-bold border border-yellow-500/20">
                    <Star className="w-3 h-3 fill-current" /> {circle.averageRating.toFixed(1)}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold font-display text-white">{circle.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">Host: {circle.hostName}</p>
                
                <div className="p-4 bg-input rounded-2xl border border-border mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Contribution</span>
                    <span className="font-bold text-white">₦{circle.contributionAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Frequency</span>
                    <span className="font-bold text-white capitalize">{circle.frequency}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" /> {circle.currentMembers} / {circle.maxMembers} Members
                  </span>
                  <span className="text-primary font-medium group-hover:underline">View Details</span>
                </div>
              </div>
            </Link>
          ))}
          {circles?.length === 0 && (
             <div className="col-span-full py-20 text-center glass-panel rounded-3xl">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-white">No Circles Available</h3>
                <p className="text-muted-foreground mt-2">Create the first Ajo circle to start group saving.</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}

export function CreateAjoPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const mutation = useCreateAjoCircle();
  const [formData, setFormData] = useState({
    name: "", description: "", contributionAmount: "", frequency: "monthly", maxMembers: "10"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mutation.mutateAsync({ data: {
        ...formData,
        contributionAmount: Number(formData.contributionAmount),
        maxMembers: Number(formData.maxMembers)
      }});
      toast({ title: "Circle Created", description: "Your Ajo circle is now live." });
      setLocation("/ajo");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Create Ajo Circle</h1>
        <p className="text-muted-foreground mt-1">Host a new contribution group.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Circle Name</label>
          <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="e.g. Lagos Traders Club" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Contribution (NGN)</label>
            <input required type="number" min="1000" value={formData.contributionAmount} onChange={e=>setFormData({...formData, contributionAmount: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="50000" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Frequency</label>
            <select value={formData.frequency} onChange={e=>setFormData({...formData, frequency: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none appearance-none">
              <option value="weekly">Weekly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Max Members</label>
          <input required type="number" min="2" max="50" value={formData.maxMembers} onChange={e=>setFormData({...formData, maxMembers: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" />
        </div>

        <button type="submit" disabled={mutation.isPending} className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
          {mutation.isPending ? "Creating..." : "Host Circle"}
        </button>
      </form>
    </div>
  );
}

export function AjoDetailPage({ params }: { params: { id: string } }) {
  const { data: circle, refetch } = useGetAjoCircle(Number(params.id));
  const joinMutation = useJoinAjoCircle();
  const { toast } = useToast();

  if (!circle) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync({ id: circle.id });
      toast({ title: "Joined!", description: "You are now a member of this circle." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Cannot join", description: err.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <Link href="/ajo" className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 w-fit">
        <ArrowRight className="w-4 h-4 rotate-180" /> Back to Circles
      </Link>

      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-display font-bold text-white">{circle.name}</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-green-400" /> Hosted by {circle.hostName}</p>
          </div>
          <button onClick={handleJoin} disabled={joinMutation.isPending || circle.currentMembers >= circle.maxMembers} className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:shadow-lg transition-all">
            {joinMutation.isPending ? "Joining..." : "Join Circle"}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="p-6 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Contribution</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">₦{circle.contributionAmount.toLocaleString()}</h3>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{circle.frequency}</p>
          </div>
          <div className="p-6 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Payout Size</p>
            <h3 className="text-2xl font-display font-bold text-primary mt-1">₦{(circle.contributionAmount * circle.maxMembers).toLocaleString()}</h3>
            <p className="text-xs text-muted-foreground mt-1">Per cycle</p>
          </div>
          <div className="p-6 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Members</p>
            <h3 className="text-2xl font-display font-bold text-white mt-1">{circle.currentMembers} / {circle.maxMembers}</h3>
            <p className="text-xs text-muted-foreground mt-1">Spots filled</p>
          </div>
        </div>

        <h3 className="font-bold text-xl mb-4">Member Roster</h3>
        <div className="space-y-3">
          {circle.members?.map(m => (
            <div key={m.id} className="p-4 bg-input/50 rounded-xl flex justify-between items-center border border-border/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/20 text-primary font-bold rounded-full flex items-center justify-center">
                  #{m.position}
                </div>
                <p className="font-medium text-white">{m.firstName} {m.lastName}</p>
              </div>
              {m.hasContributed ? (
                 <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded-full border border-green-500/20">Contributed</span>
              ) : (
                 <span className="px-3 py-1 bg-muted text-muted-foreground text-xs font-bold rounded-full border border-border">Pending</span>
              )}
            </div>
          ))}
          {!circle.members?.length && <p className="text-muted-foreground text-sm">No members yet. Be the first!</p>}
        </div>
      </div>
    </div>
  );
}
