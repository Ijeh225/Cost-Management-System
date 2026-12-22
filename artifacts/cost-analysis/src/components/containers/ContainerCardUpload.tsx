import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetContainerDocuments, getCsrfHeaders, getGetContainerDocumentsQueryKey, invalidateShipmentSummaries } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { FileText, Loader2, Upload } from "lucide-react";

// Lets Delivery & Transport upload the container card (EIR) the driver brings back
// from the shipping line. It is saved in the job's Documents as "Container card (EIR)".
export function ContainerCardUpload({ containerId }: { containerId: number }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { data: documents = [] } = useGetContainerDocuments(containerId);
  const cards = (documents as unknown as Array<{ id: number; documentType?: string; originalName: string }>)
    .filter(d => d.documentType === "container_card");

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      toast({ variant: "destructive", title: "File too large", description: "Maximum file size is 20MB" });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("section", "delivery");
      formData.append("documentType", "container_card");
      const resp = await fetch(`/api/containers/${containerId}/documents`, {
        method: "POST", credentials: "include", headers: await getCsrfHeaders(), body: formData,
      });
      if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error ?? "Upload failed");
      qc.invalidateQueries({ queryKey: getGetContainerDocumentsQueryKey(containerId) });
      invalidateShipmentSummaries(qc);
      toast({ title: "Container card uploaded", description: file.name });
    } catch (error) {
      toast({ variant: "destructive", title: "Upload failed", description: error instanceof Error ? error.message : "Please try again" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5" data-testid="container-card-upload">
      <div className="flex items-center gap-2 flex-wrap">
        <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" aria-label="Container card file"
          onChange={e => handleFile(e.target.files?.[0])} />
        <Button type="button" size="sm" variant="outline" className="h-8 text-xs gap-1.5" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
          Upload container card
        </Button>
        {cards.length === 0 && <span className="text-[11px] text-muted-foreground">Photo or PDF of the card from the shipping line</span>}
      </div>
      {cards.map(card => (
        <a key={card.id} href={`/api/documents/${card.id}`} target="_blank" rel="noreferrer"
          className="flex items-center gap-1.5 text-xs text-green-400 hover:underline" data-testid="container-card-file">
          <FileText className="w-3 h-3" /> Container card: {card.originalName}
        </a>
      ))}
    </div>
  );
}
