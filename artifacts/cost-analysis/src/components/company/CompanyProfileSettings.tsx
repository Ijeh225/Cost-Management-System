import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import { useCompanyProfile, COMPANY_PROFILE_QUERY_KEY, PUBLIC_COMPANY_PROFILE_QUERY_KEY, type CompanyProfile } from "@/hooks/use-company-profile";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Save, Trash2 } from "lucide-react";

const EMPTY: CompanyProfile = { companyName: "", tagline: "", address: "", phone: "", email: "", rcNumber: "", taxNumber: "",
  bankName: "", bankAccountName: "", bankAccountNumber: "", appName: "", logoDataUrl: "" };
const MAX_LOGO = 300 * 1024;
const FIELDS: Array<{ key: keyof CompanyProfile; label: string; hint?: string; long?: boolean }> = [
  { key: "companyName", label: "Company name", hint: "Printed at the top of every invoice, credit note, statement and report." },
  { key: "tagline", label: "Short line under the name", hint: "For example: Clearing & Forwarding Agents" },
  { key: "address", label: "Address", long: true },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "rcNumber", label: "RC number (CAC)" },
  { key: "taxNumber", label: "TIN / VAT number" },
  { key: "bankName", label: "Bank name", hint: "Shown on invoices so clients know where to pay." },
  { key: "bankAccountName", label: "Bank account name" },
  { key: "bankAccountNumber", label: "Bank account number" },
  { key: "appName", label: "App name", hint: "Shown in the menu, on the login page and in the browser tab. Leave empty to keep the current name." },
];

export function CompanyProfileSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = useCompanyProfile();
  const [form, setForm] = useState<CompanyProfile>(EMPTY);
  useEffect(() => { if (data) setForm({ ...EMPTY, ...data }); }, [data]);
  const dirty = JSON.stringify(form) !== JSON.stringify({ ...EMPTY, ...(data ?? {}) });

  const save = useMutation({
    mutationFn: () => customFetch<CompanyProfile>("/api/company-profile", { method: "PUT", body: JSON.stringify(form), headers: { "Content-Type": "application/json" } }),
    onSuccess: saved => {
      qc.setQueryData(COMPANY_PROFILE_QUERY_KEY, saved);
      qc.invalidateQueries({ queryKey: PUBLIC_COMPANY_PROFILE_QUERY_KEY });
      toast({ title: "Company Profile saved", description: "Prints and the app name now use these details." });
    },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not save", description: e.message }),
  });

  const pickLogo = (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) { toast({ variant: "destructive", title: "Use a PNG or JPEG picture" }); return; }
    if (file.size > MAX_LOGO) { toast({ variant: "destructive", title: "Logo is too big", description: "Please use a picture of 300 KB or less." }); return; }
    const reader = new FileReader();
    reader.onload = () => setForm(f => ({ ...f, logoDataUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  if (isLoading) return <div className="p-8 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  return (
    <Card className="rounded-xl border-border/60 bg-card shadow-sm p-6 space-y-5" data-testid="company-profile-settings">
      <div>
        <h2 className="text-lg font-semibold">Company Profile</h2>
        <p className="text-sm text-muted-foreground">Your company details, typed once. Every printed paper and the app name use them. Only the owner can change them.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {FIELDS.map(f => (
          <div key={f.key} className={f.long ? "space-y-1 md:col-span-2" : "space-y-1"}>
            <Label htmlFor={`cp-${f.key}`}>{f.label}</Label>
            {f.long
              ? <Textarea id={`cp-${f.key}`} rows={2} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              : <Input id={`cp-${f.key}`} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />}
            {f.hint && <p className="text-xs text-muted-foreground">{f.hint}</p>}
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Label htmlFor="cp-logo">Logo (PNG or JPEG, up to 300 KB)</Label>
        <div className="flex items-center gap-3 flex-wrap">
          {form.logoDataUrl && <img src={form.logoDataUrl} alt="Company logo" className="h-14 max-w-[180px] object-contain border rounded bg-white p-1" />}
          <Input id="cp-logo" type="file" accept="image/png,image/jpeg" className="max-w-xs" onChange={e => pickLogo(e.target.files?.[0])} />
          {form.logoDataUrl && <Button type="button" variant="ghost" size="sm" className="gap-1 text-destructive" onClick={() => setForm({ ...form, logoDataUrl: "" })}><Trash2 className="w-3 h-3" /> Remove logo</Button>}
        </div>
      </div>
      <Button onClick={() => save.mutate()} disabled={!dirty || save.isPending} className="gap-2">
        {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Company Profile
      </Button>
    </Card>
  );
}
