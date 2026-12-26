import { useQuery } from "@tanstack/react-query";
import { customFetch } from "./custom-fetch";
import { getBranchQueryOptions, type BranchQueryScope } from "./branch-query";
import type { PaymentClassificationSummary } from "./payment-schedules";

export type ClientStatementInvoice = {
  id: number;
  invoiceNumber: string;
  status: string;
  subtotal: number;
  vatAmount: number;
  total: number;
  totalPaid: number;
  outstanding: number;
  dueDate: string | null;
  notes: string;
  createdAt: string;
  payments: Array<{
    id: number;
    amount: number;
    paidAt: string;
    paymentMethod: string;
    reference: string;
    notes: string;
  }>;
  items: Array<{
    id: number;
    containerId: number | null;
    containerNumber: string | null;
    blNumber: string | null;
    description: string;
    amount: number;
    sortOrder: number;
  }>;
};

export type ClientStatementResponse = {
  client: {
    id: number;
    name: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    address: string;
  };
  period: { from: string | null; to: string | null };
  invoices: ClientStatementInvoice[];
  totals: {
    totalInvoiced: number;
    totalPaid: number;
    closingBalance: number;
    creditBalance: number;
    unallocatedDeposits: number;
    effectiveClosingBalance: number;
  };
};

export type VatSummaryInvoice = {
  id: number;
  invoiceNumber: string;
  status: string;
  clientName: string;
  subtotal: number;
  vatAmount: number;
  total: number;
  createdAt: string;
  /** Retest batch 1: reimbursable no-VAT lines and the taxable part. */
  exemptAmount?: number;
  taxableAmount?: number;
};

export type VatSummaryResponse = {
  adjustmentPolicy?: string;
  creditNotes?: Array<{ id: number; creditNoteNumber: string; invoiceNumber: string; clientName: string | null; amount: number; netAmount: number; vatAmount: number; createdAt: string }>;
  period: { from: string | null; to: string | null };
  invoices: VatSummaryInvoice[];
  totals: { totalSubtotal: number; totalVat: number; totalInvoiced: number; totalExempt?: number; totalTaxable?: number };
};

export type AgingRow = {
  id: number;
  invoiceNumber: string;
  clientName: string;
  total: number;
  outstanding: number;
  dueDate: string | null;
  daysOverdue: number;
  createdAt: string;
  branchId?: number;
  branchName?: string | null;
};

export type InvoiceAgingResponse = {
  generatedAt: string;
  branchScope?: { id: number | null; name: string };
  buckets: {
    current: AgingRow[];
    days1to30: AgingRow[];
    days31to60: AgingRow[];
    days61to90: AgingRow[];
    days90plus: AgingRow[];
  };
  totals: {
    current: number;
    days1to30: number;
    days31to60: number;
    days61to90: number;
    days90plus: number;
    grandTotal: number;
  };
};

export function useGetClientStatement(params: { clientId: number; from?: string; to?: string } | null) {
  return useQuery<ClientStatementResponse>({
    queryKey: ["/api/reports/client-statement", params?.clientId, params?.from, params?.to],
    enabled: params !== null && params.clientId > 0,
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params) {
        qs.set("clientId", String(params.clientId));
        if (params.from) qs.set("from", params.from);
        if (params.to) qs.set("to", params.to);
      }
      return customFetch(`/api/reports/client-statement?${qs}`);
    },
  });
}

export function useGetVatSummary(params: { from?: string; to?: string }) {
  return useQuery<VatSummaryResponse>({
    queryKey: ["/api/reports/vat-summary", params.from, params.to],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params.from) qs.set("from", params.from);
      if (params.to) qs.set("to", params.to);
      return customFetch(`/api/reports/vat-summary?${qs}`);
    },
  });
}

export function useGetInvoiceAging(options?: { enabled?: boolean }) {
  const { enabled = true } = options ?? {};
  return useQuery<InvoiceAgingResponse>({
    queryKey: ["/api/reports/invoice-aging"],
    enabled,
    queryFn: async () => customFetch("/api/reports/invoice-aging"),
  });
}

export type ProfitLossResponse = {
  paymentClassification?: PaymentClassificationSummary;
  adjustments?: {
    policy: string;
    totalCreditNoteNet: number;
    totalCreditNoteVat: number;
    totalBadDebts: number;
    totalRecoveries?: number;
    recoveries?: Array<{id:number;invoiceId:number;invoiceNumber:string;amount:number;createdAt:string}>;
    undatedBadDebts: number[];
    legacyBadDebtPayments: Array<{ paymentId: number; amount: number }>;
    creditNotes: Array<{ id: number; creditNoteNumber: string; invoiceNumber: string; amount: number; netAmount: number; vatAmount: number; createdAt: string }>;
    badDebts: Array<{ invoiceId: number; invoiceNumber: string; amount: number; createdAt: string }>;
  };
  period: { from: string | null; to: string | null };
  filters: { clientId: number | null };
  costBasis?: "budgeted" | "actual_paid";
  financialBasis?: {
    revenue: { id: "accrual"; label: string; description: string };
    containerCosts: { id: "budgeted" | "actual_paid"; label: string; description: string };
    overheads: { id: "actual_paid"; label: string; description: string };
    summary: string;
  };
  revenue: {
    totalRevenue: number;
    totalInvoicedInclVat: number;
    dutyBilledExcluded?: number;
    totalVatCollected: number;
    invoiceCount: number;
    byClient: Array<{ clientId: number; clientName: string; revenue: number; invoiceCount: number }>;
    excludesDrafts: boolean;
  };
  costOfSales: {
    total: number;
    shipping: number;
    customs: number;
    terminal: number;
    delivery: number;
    operations: number;
    extras: number;
    uninvoicedCogs?: number;
    dutyPassThroughExcluded?: number;
    dutyNotBilled?: number;
    dutyBilledNotYetPaid?: number;
    invoicedContainerCount?: number;
    uninvoicedContainerCount?: number;
  };
  grossProfit: number;
  grossMarginPct: number;
  overheads: {
    total: number;
    byCategory: Record<string, number>;
    appliedToNet: boolean;
  };
  netProfit: number;
  netMarginPct: number;
  containerCount: number;
  avgProfitPerContainer: number;
  monthly: Array<{
    month: string;
    badDebts?: number;
    recoveries?: number;
    revenue: number;
    costOfSales: number;
    grossProfit: number;
    overheads: number;
    netProfit: number;
    containerCount: number;
  }>;
  clients: Array<{ id: number; name: string }>;
};

export function useGetProfitLoss(params: { from?: string; to?: string; clientId?: string; costBasis?: string }, scope?: BranchQueryScope) {
  const { query, request } = getBranchQueryOptions(scope, ["/api/reports/pl", params.from, params.to, params.clientId, params.costBasis]);
  return useQuery<ProfitLossResponse>({
    ...query,
    queryFn: async ({ signal }) => {
      const qs = new URLSearchParams();
      if (params.from) qs.set("from", params.from);
      if (params.to) qs.set("to", params.to);
      if (params.clientId && params.clientId !== "all") qs.set("clientId", params.clientId);
      if (params.costBasis === "actual_paid") qs.set("costBasis", "actual_paid");
      return customFetch(`/api/reports/pl?${qs}`, { ...request, signal });
    },
  });
}

export type DisbursementReconciliationSection = {
  budgeted: number;
  disbursed: number;
  variance: number;
};

export type DisbursementFinancialBasis = {
  budgeted: { id: "budgeted"; label: string; description: string };
  actualPaid: { id: "actual_paid"; label: string; description: string };
  summary: string;
};

export type DisbursementReconciliationRow = {
  containerId: number;
  containerNumber: string;
  customerName: string;
  blNumber: string | null;
  status: string;
  branchId?: number | null;
  branchName?: string | null;
  sections: Record<string, DisbursementReconciliationSection>;
  totals: { budgeted: number; disbursed: number; variance: number };
};

export type DisbursementReconciliationResponse = {
  period: { from: string | null; to: string | null; status: string | null };
  financialBasis: DisbursementFinancialBasis;
  rows: DisbursementReconciliationRow[];
  aggregate: {
    sections: Record<string, DisbursementReconciliationSection>;
    totals: { budgeted: number; disbursed: number; variance: number };
  };
};

export function useGetDisbursementReconciliation(
  params: { from?: string; to?: string; status?: string },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options ?? {};
  return useQuery<DisbursementReconciliationResponse>({
    queryKey: ["/api/reports/disbursement-reconciliation", params.from, params.to, params.status],
    enabled,
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params.from) qs.set("from", params.from);
      if (params.to) qs.set("to", params.to);
      if (params.status) qs.set("status", params.status);
      return customFetch(`/api/reports/disbursement-reconciliation?${qs}`);
    },
  });
}

export type CashFlowTxn = {
  id: string;
  date: string;
  type: "invoice_payment" | "client_deposit" | "overhead_expense" | "payment_schedule" | "fund_addition" | "container_expense" | "duty_payment" | "bank_transfer";
  direction: "in" | "out";
  description: string;
  category: string | null;
  bankId: number | null;
  bankName: string | null;
  reference: string | null;
  amount: number;
};

export type CashFlowResponse = {
  period: { from: string | null; to: string | null };
  filters: { bankId: number | null };
  inflows: CashFlowTxn[];
  outflows: CashFlowTxn[];
  totals: {
    openingBalance: number;
    totalIn: number;
    totalOut: number;
    netCashFlow: number;
    closingBalance: number;
  };
  breakdown: {
    byBank: Array<{ bankId: number | null; bankName: string; totalIn: number; totalOut: number }>;
    outflowByCategory: Record<string, number>;
    inflowByType: Record<string, number>;
  };
  banks: Array<{ id: number; name: string }>;
};

export function useGetCashFlow(params: { from?: string; to?: string; bankId?: string }) {
  return useQuery<CashFlowResponse>({
    queryKey: ["/api/reports/cashflow", params.from, params.to, params.bankId],
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params.from) qs.set("from", params.from);
      if (params.to) qs.set("to", params.to);
      if (params.bankId && params.bankId !== "all") qs.set("bankId", params.bankId);
      return customFetch(`/api/reports/cashflow?${qs}`);
    },
  });
}

export type DeliveryAnalyticsItem = {
  id: number;
  containerNumber: string;
  blNumber: string | null;
  clientName: string | null;
  status: string;
  deliveredAt: string;
  deliveredAtEstimated: boolean;
  clearingCharges: number;
  daysToComplete: number | null;
  createdAt: string;
  truckNumber: string | null;
  driverName: string | null;
  dispatchOfficer: string | null;
  deliveryStatus: string;
  deliveryLocation: string | null;
  offloadingConfirmed: boolean;
  emptyReturnDate: string | null;
  gateInDate: string | null;
  totalCustodyDays: number | null;
  custodyClosed: boolean;
};

export type DeliveryAnalyticsResponse = {
  count: number;
  totalRevenue: number;
  avgDays: number | null;
  items: (DeliveryAnalyticsItem & { branchId?: number | null; branchName?: string | null })[];
  branchScope?: { id: number | null; name: string };
};

export function useDeliveryAnalyticsReport(
  params: { from?: string; to?: string },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options ?? {};
  const qs = new URLSearchParams();
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);
  return useQuery<DeliveryAnalyticsResponse>({
    queryKey: ["/api/analytics/deliveries", params.from, params.to],
    enabled,
    queryFn: async () => customFetch(`/api/analytics/deliveries?${qs}`),
  });
}

export type VatLiabilityMonth = {
  label: string;
  month: number;
  year: number;
  vatCollected: number;
  taxableAmount: number;
  invoiceCount: number;
};

export type VatLiabilityQuarter = {
  label: string;
  year: number;
  quarter: number;
  from: string;
  to: string;
  vatCollected: number;
  taxableAmount: number;
  invoiceCount: number;
  creditNoteVatDeduction: number;
  months?: VatLiabilityMonth[];
};

export type VatLiabilityResponse = {
  currentQuarter: VatLiabilityQuarter;
  quarters: VatLiabilityQuarter[];
  currentYearTotal: {
    vatCollected: number;
    taxableAmount: number;
    invoiceCount: number;
  };
};

export function useGetVatLiability(scope?: BranchQueryScope) {
  const { query, request } = getBranchQueryOptions(scope, ["/api/reports/vat-liability"]);
  return useQuery<VatLiabilityResponse>({
    ...query,
    queryFn: ({ signal }) => customFetch("/api/reports/vat-liability", { ...request, signal }),
  });
}

export type FxHistoryEntry = {
  containerId: number;
  containerNumber: string;
  section: string;
  usdAmount: number;
  exchangeRate: number;
  ngnEquivalent: number;
  recordedAt: string;
};

export type FxHistoryResponse = {
  entries: FxHistoryEntry[];
  period: { from: string | null; to: string | null };
  totals: { totalUsd: number; totalNgn: number };
};

export function useGetFxHistory(
  params: { from?: string; to?: string },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options ?? {};
  const qs = new URLSearchParams();
  if (params.from) qs.set("from", params.from);
  if (params.to) qs.set("to", params.to);
  return useQuery<FxHistoryResponse>({
    queryKey: ["/api/reports/fx-history", params.from, params.to],
    enabled,
    queryFn: async () => customFetch(`/api/reports/fx-history?${qs}`),
  });
}

export type BranchComparisonRow = {
  branchId: number;
  branchName: string;
  isActive: boolean;
  containers: number;
  revenue: number;
  costs: number;
  grossProfit: number;
  overheads: number;
  badDebts?: number;
  otherIncome?: number;
  netProfit: number;
  marginPct: number;
  avgTurnaroundDays: number;
  outstandingReceivables: number;
};

export type BranchComparisonResponse = {
  paymentClassification?: PaymentClassificationSummary;
  legacyBadDebtPayments?: Array<{ paymentId: number; amount: number }>;
  adjustmentPolicy?: string;
  undatedBadDebts?: number[];
  period: { from: string | null; to: string | null };
  rows: BranchComparisonRow[];
  totals: {
    containers: number;
    revenue: number;
    costs: number;
    grossProfit: number;
    overheads: number;
    badDebts?: number;
    otherIncome?: number;
    netProfit: number;
    outstandingReceivables: number;
  };
  financialBasis: {
    revenue: { id: "accrual"; label: string; description: string };
    containerCosts: { id: "actual_paid"; label: string; description: string };
    overheads: { id: "actual_paid"; label: string; description: string };
    summary: string;
  };
  generatedAt: string;
};

export function useGetBranchComparison(
  params: { from?: string; to?: string },
  options?: { enabled?: boolean }
) {
  const { enabled = true } = options ?? {};
  return useQuery<BranchComparisonResponse>({
    queryKey: ["/api/reports/branch-comparison", params.from, params.to],
    enabled,
    queryFn: async () => {
      const qs = new URLSearchParams();
      if (params.from) qs.set("from", params.from);
      if (params.to) qs.set("to", params.to);
      return customFetch(`/api/reports/branch-comparison?${qs}`);
    },
  });
}
