import { useCompanyProfile, companyDisplayName } from "@/hooks/use-company-profile";

// Shared top-of-paper company block for every print (fix 1). It keeps each print's own
// CSS class names so the existing look stays the same.
export function CompanyBrand({ nameClass = "company-name", subClass = "company-sub", showContacts = true }: { nameClass?: string; subClass?: string; showContacts?: boolean }) {
  const { data: p, isLoading } = useCompanyProfile();
  const contacts = [p?.phone, p?.email].filter(Boolean).join(" · ");
  const ids = [p?.rcNumber && `RC ${p.rcNumber}`, p?.taxNumber && `TIN ${p.taxNumber}`].filter(Boolean).join(" · ");
  return (
    <div data-testid="company-brand">
      <style>{`@media print { .company-profile-reminder { display: none !important; } }`}</style>
      {p?.logoDataUrl && <img src={p.logoDataUrl} alt="" style={{ maxHeight: 56, maxWidth: 180, objectFit: "contain", display: "block", marginBottom: 6 }} />}
      <div className={nameClass}>{companyDisplayName(p)}</div>
      {p?.tagline && <div className={subClass}>{p.tagline}</div>}
      {showContacts && (p?.address || contacts || ids) && (
        <div style={{ fontSize: 11, color: "#475569", lineHeight: 1.5, marginTop: 4, whiteSpace: "pre-line" }}>
          {p?.address && <div>{p.address}</div>}
          {contacts && <div>{contacts}</div>}
          {ids && <div>{ids}</div>}
        </div>
      )}
      {!isLoading && !p?.companyName && (
        <div className="company-profile-reminder" style={{ marginTop: 6, fontSize: 11, color: "#b45309", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 6, padding: "4px 8px", display: "inline-block" }}>
          Company details are not set. The owner can add them in Settings → Company Profile.
        </div>
      )}
    </div>
  );
}

/** Inline company name for footers. */
export function CompanyName() {
  const { data } = useCompanyProfile();
  return <>{companyDisplayName(data)}</>;
}

/** Payment details block for invoices (only when the owner has filled in bank details). */
export function CompanyBankDetails() {
  const { data: p } = useCompanyProfile();
  if (!p?.bankName && !p?.bankAccountNumber) return null;
  return (
    <div data-testid="company-bank-details" style={{ marginTop: 16, padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12, color: "#334155", lineHeight: 1.7 }}>
      <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "#64748b" }}>Payment details</div>
      {p.bankName && <div>Bank: <strong>{p.bankName}</strong></div>}
      {p.bankAccountName && <div>Account name: <strong>{p.bankAccountName}</strong></div>}
      {p.bankAccountNumber && <div>Account number: <strong>{p.bankAccountNumber}</strong></div>}
    </div>
  );
}
