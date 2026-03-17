import { useState } from "react";
import { useGetFiles, useDeleteFile } from "@workspace/api-client-react";
import { uploadFile } from "@/lib/api";
import { UploadCloud, FileText, Trash2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

export function FilesPage() {
  const { data: files, refetch, isLoading } = useGetFiles();
  const delMutation = useDeleteFile();
  const { toast } = useToast();
  
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [destructDays, setDestructDays] = useState("");

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    try {
      await uploadFile({ 
        file, 
        selfDestructDays: destructDays ? Number(destructDays) : null 
      });
      toast({ title: "Upload Success", description: "File securely encrypted and stored." });
      setFile(null);
      setDestructDays("");
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Upload Failed", description: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if(!confirm("Permanently delete this file?")) return;
    try {
      await delMutation.mutateAsync({ id });
      toast({ title: "Deleted", description: "File permanently erased." });
      refetch();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-3xl font-display font-bold">Secure File Vault</h1>
        <p className="text-muted-foreground mt-1">Encrypted storage for your sensitive documents.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleUpload} className="glass-panel p-6 rounded-3xl space-y-6 sticky top-8">
            <h3 className="font-bold font-display text-lg">Upload Document</h3>
            
            <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center bg-input/50 hover:bg-input transition-colors relative cursor-pointer">
              <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <UploadCloud className="w-10 h-10 text-primary mx-auto mb-3" />
              <p className="text-sm font-medium text-white">{file ? file.name : "Click or drag file here"}</p>
              <p className="text-xs text-muted-foreground mt-1">{file ? `${(file.size/1024/1024).toFixed(2)} MB` : "Max size 50MB"}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Self-Destruct Timer (Days, optional)</label>
              <input type="number" min="1" max="365" value={destructDays} onChange={e=>setDestructDays(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-input border border-border focus:border-primary outline-none" placeholder="e.g. 7" />
            </div>

            <button type="submit" disabled={!file || isUploading} className="w-full py-3 bg-primary text-primary-foreground font-bold rounded-xl shadow-lg hover:-translate-y-0.5 disabled:opacity-50 transition-all">
              {isUploading ? "Encrypting & Uploading..." : "Secure Upload"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="p-6 border-b border-border bg-card/50">
              <h3 className="font-bold font-display text-lg">Your Files</h3>
            </div>
            
            <div className="divide-y divide-border/50">
              {isLoading && <div className="p-8 text-center text-muted-foreground animate-pulse">Loading...</div>}
              {!isLoading && files?.length === 0 && (
                <div className="p-16 text-center text-muted-foreground flex flex-col items-center">
                  <FileText className="w-12 h-12 mb-3 opacity-20" />
                  <p>No files in your vault.</p>
                </div>
              )}
              {files?.map(f => (
                <div key={f.id} className="p-5 flex items-center justify-between hover:bg-white/5 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-white line-clamp-1">{f.originalName}</p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{(f.size/1024).toFixed(1)} KB</span>
                        <span>•</span>
                        <span>{new Date(f.createdAt).toLocaleDateString()}</span>
                        {f.selfDestructAt && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-orange-400">
                              <Clock className="w-3 h-3" /> 
                              Destructs in {formatDistanceToNow(new Date(f.selfDestructAt))}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(f.id)} className="p-3 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100 focus:opacity-100">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
