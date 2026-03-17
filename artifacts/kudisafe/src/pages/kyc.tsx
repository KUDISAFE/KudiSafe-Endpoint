import { useState } from "react";
import { useGetKyc } from "@workspace/api-client-react";
import { submitKyc } from "@/lib/api";
import { ShieldCheck, AlertCircle, Clock, Upload, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function KycPage() {
  const { data: kyc, refetch, isLoading } = useGetKyc();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({ fullName: "", dateOfBirth: "", idType: "NIN" });
  const [idDoc, setIdDoc] = useState<File|null>(null);
  const [selfie, setSelfie] = useState<File|null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!idDoc || !selfie) return toast({ variant: "destructive", title: "Missing Files", description: "Please upload both ID and selfie." });
    setIsSubmitting(true);
    try {
      await submitKyc({ ...formData, idDocument: idDoc, selfie });
      toast({ title: "Submitted", description: "KYC application is under review." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="animate-pulse h-96 bg-card rounded-3xl" />;

  const status = kyc?.status;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Identity Verification</h1>
        <p className="text-muted-foreground mt-1">Comply with regulations to unlock all features.</p>
      </div>

      {status === 'approved' && (
        <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-4">
          <ShieldCheck className="w-10 h-10 text-green-500" />
          <div>
            <h3 className="font-bold text-green-400 text-lg">Verification Complete</h3>
            <p className="text-sm text-green-400/80">Your account is fully verified. All limits removed.</p>
          </div>
        </div>
      )}

      {status === 'pending' && (
        <div className="p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center gap-4">
          <Clock className="w-10 h-10 text-yellow-500" />
          <div>
            <h3 className="font-bold text-yellow-400 text-lg">Review in Progress</h3>
            <p className="text-sm text-yellow-400/80">Our compliance team is reviewing your documents.</p>
          </div>
        </div>
      )}

      {status === 'rejected' && (
        <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex flex-col gap-2">
          <div className="flex items-center gap-4">
            <AlertCircle className="w-10 h-10 text-red-500" />
            <div>
              <h3 className="font-bold text-red-400 text-lg">Verification Failed</h3>
              <p className="text-sm text-red-400/80">Please address the issues and resubmit.</p>
            </div>
          </div>
          {kyc.rejectionReason && <p className="mt-2 text-sm bg-black/20 p-3 rounded-lg text-red-300 font-mono">Reason: {kyc.rejectionReason}</p>}
        </div>
      )}

      {(!status || status === 'rejected') && (
        <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Full Legal Name</label>
            <input required value={formData.fullName} onChange={e=>setFormData({...formData, fullName: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="As it appears on your ID" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Date of Birth</label>
              <input required type="date" value={formData.dateOfBirth} onChange={e=>setFormData({...formData, dateOfBirth: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none [color-scheme:dark]" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">ID Type</label>
              <select value={formData.idType} onChange={e=>setFormData({...formData, idType: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none appearance-none">
                <option value="NIN">National ID (NIN)</option>
                <option value="BVN">BVN</option>
                <option value="DRIVERS_LICENSE">Driver's License</option>
                <option value="PASSPORT">International Passport</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
             <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center bg-input/50 relative cursor-pointer hover:border-primary/50 transition-colors">
               <input required type="file" accept="image/*" onChange={e => setIdDoc(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
               <ImageIcon className="w-8 h-8 mx-auto mb-2 text-primary" />
               <p className="text-sm font-bold text-white">{idDoc ? idDoc.name : "Upload ID Document"}</p>
               <p className="text-xs text-muted-foreground mt-1">Clear photo of the document</p>
             </div>
             
             <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center bg-input/50 relative cursor-pointer hover:border-primary/50 transition-colors">
               <input required type="file" accept="image/*" capture="user" onChange={e => setSelfie(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
               <Upload className="w-8 h-8 mx-auto mb-2 text-primary" />
               <p className="text-sm font-bold text-white">{selfie ? selfie.name : "Upload Selfie"}</p>
               <p className="text-xs text-muted-foreground mt-1">Well-lit face photo</p>
             </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full py-3.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all mt-4">
            {isSubmitting ? "Encrypting & Submitting..." : "Submit Verification"}
          </button>
        </form>
      )}
    </div>
  );
}
