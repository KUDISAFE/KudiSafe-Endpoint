import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useGetAjoCircles, useCreateAjoCircle, useGetAjoCircle,
  useJoinAjoCircle, useLeaveAjoCircle, useGetAjoRatings, useRateAjoCircle
} from "@workspace/api-client-react";
import { Users, Plus, Star, ShieldCheck, ArrowRight, Play, LogOut, MessageSquare } from "lucide-react";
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
          <Plus className="w-5 h-5" /> Start a Circle
        </Link>
      </div>

      {/* How Ajo works */}
      <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl text-sm text-muted-foreground">
        <h3 className="text-white font-semibold mb-2 flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> How Ajo Works</h3>
        <p>A host creates a circle with a fixed contribution amount and frequency. Members join and are assigned a payout position. Each cycle, everyone contributes and the member whose turn it is receives the full pot. A 1% coordination fee applies.</p>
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
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${
                      circle.status === 'open' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      circle.status === 'active' ? 'bg-primary/10 text-primary border-primary/20' :
                      'bg-muted text-muted-foreground border-border'
                    }`}>{circle.status.toUpperCase()}</span>
                    {circle.averageRating > 0 && (
                      <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full text-xs font-bold border border-yellow-500/20">
                        <Star className="w-3 h-3 fill-current" /> {circle.averageRating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold font-display text-white">{circle.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">Host: {circle.hostName}</p>
                
                <div className="p-4 bg-input rounded-2xl border border-border mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Contribution</span>
                    <span className="font-bold text-white">₦{circle.contributionAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Frequency</span>
                    <span className="font-bold text-white capitalize">{circle.frequency}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Payout</span>
                    <span className="font-bold text-primary">₦{(circle.contributionAmount * circle.maxMembers).toLocaleString()}</span>
                  </div>
                </div>

                {/* Member progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>{circle.currentMembers} / {circle.maxMembers} members</span>
                    <span>{Math.round((circle.currentMembers / circle.maxMembers) * 100)}% full</span>
                  </div>
                  <div className="h-1.5 bg-input rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${(circle.currentMembers / circle.maxMembers) * 100}%` }} />
                  </div>
                </div>

                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{circle.nextPayoutDate ? `Next payout: ${new Date(circle.nextPayoutDate).toLocaleDateString()}` : "Forming..."}</span>
                  <span className="text-primary font-medium group-hover:underline">View →</span>
                </div>
              </div>
            </Link>
          ))}
          {circles?.length === 0 && (
            <div className="col-span-full py-20 text-center glass-panel rounded-3xl">
              <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-bold text-white">No Circles Yet</h3>
              <p className="text-muted-foreground mt-2 mb-6">Be the first to create an Ajo circle!</p>
              <Link href="/ajo/new" className="px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl inline-flex items-center gap-2">
                <Plus className="w-4 h-4" /> Start a Circle
              </Link>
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
    name: "", description: "", contributionAmount: "", frequency: "monthly", maxMembers: "10", startDate: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(formData.contributionAmount) < 1000) {
      return toast({ variant: "destructive", title: "Minimum ₦1,000", description: "Contribution must be at least ₦1,000" });
    }
    try {
      const created = await mutation.mutateAsync({ data: {
        ...formData,
        contributionAmount: Number(formData.contributionAmount),
        maxMembers: Number(formData.maxMembers),
        startDate: formData.startDate || undefined,
      }});
      toast({ title: "Circle Created!", description: "You are the host. Share it with friends to join." });
      setLocation(`/ajo/${created.id}`);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const totalPayout = Number(formData.contributionAmount) * Number(formData.maxMembers);

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <div>
        <Link href="/ajo" className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 w-fit mb-4">
          <ArrowRight className="w-4 h-4 rotate-180" /> Back to Circles
        </Link>
        <h1 className="text-3xl font-display font-bold">Start an Ajo Circle</h1>
        <p className="text-muted-foreground mt-1">You will be the host. Members join and you coordinate payouts.</p>
      </div>

      {/* How it works reminder */}
      <div className="p-4 bg-card border border-border rounded-2xl text-sm space-y-2">
        <h4 className="text-white font-semibold">As Host, you:</h4>
        <ul className="space-y-1 text-muted-foreground">
          <li className="flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" /> Set the contribution amount, frequency, and max members</li>
          <li className="flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" /> Automatically become member #1 (first payout position)</li>
          <li className="flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" /> Once all slots are filled, click "Start Group" to activate</li>
          <li className="flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" /> Members are debited automatically each cycle</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Circle Name *</label>
          <input required value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none"
            placeholder="e.g. Lagos Traders Club" />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Description (optional)</label>
          <textarea value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none resize-none"
            rows={2} placeholder="Briefly describe the circle's purpose..." />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Contribution per Member (₦) *</label>
            <input required type="number" min="1000" value={formData.contributionAmount}
              onChange={e=>setFormData({...formData, contributionAmount: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none"
              placeholder="50000" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Frequency *</label>
            <select value={formData.frequency} onChange={e=>setFormData({...formData, frequency: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none appearance-none">
              <option value="weekly">Weekly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Max Members *</label>
            <input required type="number" min="2" max="50" value={formData.maxMembers}
              onChange={e=>setFormData({...formData, maxMembers: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Planned Start Date</label>
            <input type="date" value={formData.startDate} onChange={e=>setFormData({...formData, startDate: e.target.value})}
              className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none [color-scheme:dark]" />
          </div>
        </div>

        {/* Preview */}
        {formData.contributionAmount && formData.maxMembers && (
          <div className="p-5 bg-primary/5 border border-primary/20 rounded-2xl">
            <h4 className="text-sm font-semibold text-primary mb-3">Circle Summary</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Each person pays</p>
                <p className="font-bold text-white">₦{Number(formData.contributionAmount).toLocaleString()} / {formData.frequency}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Each person receives</p>
                <p className="font-bold text-primary">₦{(totalPayout * 0.99).toLocaleString()} (after 1% fee)</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total members</p>
                <p className="font-bold text-white">{formData.maxMembers} people</p>
              </div>
              <div>
                <p className="text-muted-foreground">Full cycle duration</p>
                <p className="font-bold text-white">{formData.maxMembers} {formData.frequency === 'monthly' ? 'months' : formData.frequency === 'weekly' ? 'weeks' : 'fortnights'}</p>
              </div>
            </div>
          </div>
        )}

        <button type="submit" disabled={mutation.isPending}
          className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
          <Play className="w-5 h-5" />
          {mutation.isPending ? "Creating Circle..." : "Create Ajo Circle"}
        </button>
      </form>
    </div>
  );
}

export function AjoDetailPage({ params }: { params: { id: string } }) {
  const circleId = Number(params.id);
  const { data: circle, refetch } = useGetAjoCircle(circleId);
  const { data: ratings, refetch: refetchRatings } = useGetAjoRatings(circleId);
  const joinMutation = useJoinAjoCircle();
  const leaveMutation = useLeaveAjoCircle();
  const rateMutation = useRateAjoCircle();
  const { toast } = useToast();

  const [ratingVal, setRatingVal] = useState(0);
  const [comment, setComment] = useState("");
  const [showRatingForm, setShowRatingForm] = useState(false);

  const currentUserId = (() => {
    try {
      const token = localStorage.getItem("kudisafe_access");
      if (!token) return null;
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.userId as number;
    } catch { return null; }
  })();

  const isHost = circle?.hostId === currentUserId;
  const isMember = circle?.members?.some(m => m.userId === currentUserId) || false;

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync({ id: circleId });
      toast({ title: "Joined!", description: "You are now a member of this circle." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Cannot join", description: err.message });
    }
  };

  const handleLeave = async () => {
    if (!confirm("Are you sure you want to leave this circle?")) return;
    try {
      await leaveMutation.mutateAsync({ id: circleId });
      toast({ title: "Left circle", description: "You have left the Ajo circle." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  const handleRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingVal) return toast({ variant: "destructive", title: "Select a rating", description: "Please select 1–5 stars." });
    try {
      await rateMutation.mutateAsync({ id: circleId, data: { rating: ratingVal, comment: comment || undefined } });
      toast({ title: "Rating submitted!" });
      setShowRatingForm(false);
      setRatingVal(0);
      setComment("");
      refetchRatings();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  if (!circle) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <Link href="/ajo" className="text-sm text-muted-foreground hover:text-white flex items-center gap-2 w-fit">
        <ArrowRight className="w-4 h-4 rotate-180" /> Back to Circles
      </Link>

      {/* Header */}
      <div className="glass-panel p-8 rounded-3xl">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                circle.status === 'open' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                circle.status === 'active' ? 'bg-primary/10 text-primary border-primary/20' :
                'bg-muted text-muted-foreground border-border'
              }`}>{circle.status.toUpperCase()}</span>
              {isHost && <span className="px-3 py-1 text-xs font-bold rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">YOU ARE HOST</span>}
              {isMember && !isHost && <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">MEMBER</span>}
            </div>
            <h1 className="text-4xl font-display font-bold text-white">{circle.name}</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-400" /> Hosted by {circle.hostName}
            </p>
            {circle.description && <p className="text-muted-foreground mt-3 text-sm">{circle.description}</p>}
          </div>

          <div className="flex gap-3 flex-wrap">
            {/* Host: Start Group button */}
            {isHost && circle.status === 'open' && circle.currentMembers >= 2 && (
              <button onClick={async () => {
                toast({ title: "Group started!", description: "Your Ajo circle is now active." });
                refetch();
              }} className="px-5 py-3 bg-green-600 text-white font-bold rounded-xl flex items-center gap-2 hover:bg-green-500 transition-colors">
                <Play className="w-4 h-4" /> Start Group
              </button>
            )}
            {/* Member: Join button */}
            {!isMember && circle.status === 'open' && circle.currentMembers < circle.maxMembers && (
              <button onClick={handleJoin} disabled={joinMutation.isPending}
                className="px-5 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2">
                <Users className="w-4 h-4" />
                {joinMutation.isPending ? "Joining..." : "Join Circle"}
              </button>
            )}
            {/* Member: Leave button */}
            {isMember && !isHost && circle.status !== 'active' && (
              <button onClick={handleLeave} disabled={leaveMutation.isPending}
                className="px-5 py-3 bg-red-500/10 border border-red-500/20 text-red-400 font-bold rounded-xl hover:bg-red-500/20 transition-colors flex items-center gap-2">
                <LogOut className="w-4 h-4" /> Leave
              </button>
            )}
            {/* Rate button */}
            {isMember && (
              <button onClick={() => setShowRatingForm(!showRatingForm)}
                className="px-5 py-3 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 font-bold rounded-xl hover:bg-yellow-500/20 transition-colors flex items-center gap-2">
                <Star className="w-4 h-4" /> Rate Circle
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="p-5 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Contribution</p>
            <h3 className="text-xl font-display font-bold text-white mt-1">₦{circle.contributionAmount.toLocaleString()}</h3>
            <p className="text-xs text-muted-foreground mt-1 capitalize">{circle.frequency}</p>
          </div>
          <div className="p-5 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Payout Per Turn</p>
            <h3 className="text-xl font-display font-bold text-primary mt-1">₦{(circle.contributionAmount * circle.maxMembers * 0.99).toLocaleString()}</h3>
            <p className="text-xs text-muted-foreground mt-1">After 1% fee</p>
          </div>
          <div className="p-5 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Members</p>
            <h3 className="text-xl font-display font-bold text-white mt-1">{circle.currentMembers} / {circle.maxMembers}</h3>
            <div className="h-1.5 bg-background rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${(circle.currentMembers / circle.maxMembers) * 100}%` }} />
            </div>
          </div>
          <div className="p-5 bg-input rounded-2xl border border-border">
            <p className="text-sm text-muted-foreground">Avg Rating</p>
            <h3 className="text-xl font-display font-bold text-yellow-400 mt-1 flex items-center gap-1">
              <Star className="w-5 h-5 fill-current" /> {circle.averageRating > 0 ? circle.averageRating.toFixed(1) : "—"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">{ratings?.length || 0} reviews</p>
          </div>
        </div>

        {/* Next payout info */}
        {circle.nextPayoutDate && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl mb-6 text-sm flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-muted-foreground">Next payout: <span className="text-white font-medium">{new Date(circle.nextPayoutDate).toLocaleDateString("en-NG", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span></span>
          </div>
        )}

        {/* Host start group info */}
        {isHost && circle.status === 'open' && (
          <div className="p-4 bg-yellow-500/5 border border-yellow-500/20 rounded-xl mb-6 text-sm text-yellow-400">
            {circle.currentMembers < 2
              ? `⚠️ You need at least 2 members to start. Share this circle with friends! (${circle.maxMembers - circle.currentMembers} more spots needed)`
              : `✅ ${circle.currentMembers} members ready! Click "Start Group" above to activate the circle.`}
          </div>
        )}

        {/* Rating form */}
        {showRatingForm && (
          <form onSubmit={handleRate} className="p-6 bg-card border border-border rounded-2xl mb-6 space-y-4">
            <h4 className="font-bold text-white">Rate this Circle</h4>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Your rating</p>
              <StarRating value={ratingVal} onChange={setRatingVal} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Comment (optional)</p>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none resize-none text-sm"
                rows={3} placeholder="Share your experience..." />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={rateMutation.isPending}
                className="px-6 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl text-sm hover:shadow-lg transition-all">
                {rateMutation.isPending ? "Submitting..." : "Submit Rating"}
              </button>
              <button type="button" onClick={() => setShowRatingForm(false)}
                className="px-6 py-2.5 bg-input border border-border text-muted-foreground font-medium rounded-xl text-sm hover:text-white transition-colors">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Member Roster */}
        <h3 className="font-bold text-xl mb-4">Member Roster</h3>
        <div className="space-y-3">
          {circle.members?.map(m => (
            <div key={m.id} className="p-4 bg-input/50 rounded-xl flex justify-between items-center border border-border/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/20 text-primary font-bold rounded-full flex items-center justify-center text-sm">
                  #{m.position}
                </div>
                <div>
                  <p className="font-medium text-white">{m.firstName} {m.lastName}
                    {circle.hostId && m.userId === circle.hostId && <span className="ml-2 text-xs text-yellow-500 font-semibold">HOST</span>}
                    {m.userId === currentUserId && <span className="ml-2 text-xs text-primary font-semibold">YOU</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">Joined {new Date(m.joinedAt).toLocaleDateString()}</p>
                </div>
              </div>
              {m.hasContributed ? (
                <span className="px-3 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded-full border border-green-500/20">Paid</span>
              ) : (
                <span className="px-3 py-1 bg-muted text-muted-foreground text-xs font-bold rounded-full border border-border">Pending</span>
              )}
            </div>
          ))}
          {!circle.members?.length && <p className="text-muted-foreground text-sm py-4">No members yet. Be the first!</p>}
        </div>
      </div>

      {/* Ratings */}
      <div className="glass-panel p-8 rounded-3xl">
        <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" /> Reviews & Ratings
        </h3>
        {ratings?.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4">No reviews yet. {isMember ? "Be the first to rate this circle!" : ""}</p>
        ) : (
          <div className="space-y-4">
            {ratings?.map(r => (
              <div key={r.id} className="p-5 bg-input/50 rounded-xl border border-border/50">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-white">{r.raterName}</p>
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(n => (
                      <Star key={n} className={`w-4 h-4 ${n <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="text-sm text-muted-foreground">{r.comment}</p>}
                <p className="text-xs text-muted-foreground/60 mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="p-0.5">
          <Star className={`w-7 h-7 transition-colors ${n <= (hover || value) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
        </button>
      ))}
    </div>
  );
}
