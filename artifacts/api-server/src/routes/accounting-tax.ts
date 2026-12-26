import { Router } from "express";
import { z } from "zod";
import { pool } from "@workspace/db";
import { getBranchScope, requireFinanceAccess, userCanAccessBranch, type AuthRequest } from "../lib/auth.js";
import { AccountingError, requireAccounting, requireAccountingEnabled } from "../lib/accounting-rules.js";
import { taxConfigurationSchema } from "../lib/accounting-tax.js";
import { NativeAccounting } from "../lib/native-accounting.js";

export const accountingTaxRouter=Router();const engine=new NativeAccounting(pool);
const path="/accounting/books/:bookId/tax-configuration";
const id=z.number().int().positive().refine(Number.isSafeInteger),pathId=z.string().regex(/^[1-9]\d*$/).transform(Number).refine(Number.isSafeInteger);
const ref=z.string().trim().min(1).max(300),code=z.string().regex(/^[A-Z][A-Z0-9_-]{0,19}$/);
const source=z.discriminatedUnion("kind",[
  z.object({kind:z.literal("duty_reversal"),id,evidence:ref}).strict(),
  z.object({kind:z.enum(["duty_payment","container_payment"]),id,evidence:ref,configurationId:id,taxCode:code,basis:z.enum(["inclusive","exclusive"]),taxAmount:z.string(),settlementAccountId:id}).strict(),
  z.object({kind:z.literal("invoice"),id,evidence:ref,configurationId:id,taxCode:code,recognitionDate:z.string(),receivableAccountId:id,incomeAccountId:id,
    items:z.array(z.object({itemId:id,code}).strict()).min(1).max(150).optional()}).strict(),
]);
function scope(req:AuthRequest,report=false) {
  const parsed=z.object({branchId:pathId.optional(),...(report?{from:z.string(),to:z.string()}: {})}).strict().parse(req.query);
  const active=getBranchScope(req),selected=parsed.branchId??active;
  requireAccounting(typeof selected==="number"&&(active===null||active===selected)&&userCanAccessBranch(req,selected),"FORBIDDEN","Select one authorised accounting branch");
  return selected;
}
function failed(res:import("express").Response,error:unknown) {
  if(error instanceof z.ZodError)return res.status(400).json({error:"Invalid tax configuration request",code:"INVALID_REQUEST"});
  if(error instanceof AccountingError)return res.status(error.code==="FORBIDDEN"?403:error.code==="NOT_FOUND"?404:error.code==="ACCOUNTING_DISABLED"?503:400).json({error:error.message,code:error.code});
  console.error("[tax configuration]",error);return res.status(500).json({error:"Unable to complete tax configuration",code:"ACCOUNTING_UNAVAILABLE"});
}
accountingTaxRouter.use(path,requireFinanceAccess,(_req,res,next)=>{res.setHeader("Cache-Control","no-store");next();});
accountingTaxRouter.get(path,async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();return res.json(await engine.taxWorkspace(pathId.parse(req.params.bookId),scope(req),req.user!.id));}catch(e){return failed(res,e);}
});
accountingTaxRouter.post(path,async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();return res.json(await engine.prepareTaxConfiguration(pathId.parse(req.params.bookId),scope(req),req.user!.id,taxConfigurationSchema.parse(req.body)));}catch(e){return failed(res,e);}
});
accountingTaxRouter.post(path+"/:configurationId/action",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();const body=z.object({action:z.enum(["approve","reject","cancel"]),reason:z.string().trim().min(1).max(2000)}).strict().parse(req.body);
    return res.json(await engine.taxConfigurationAction(pathId.parse(req.params.bookId),scope(req),req.user!.id,pathId.parse(req.params.configurationId),body.action,body.reason));}catch(e){return failed(res,e);}
});
accountingTaxRouter.get(path+"/sources/:kind/:sourceId",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();return res.json(await engine.configuredSource(pathId.parse(req.params.bookId),scope(req),req.user!.id,
    z.enum(["invoice","duty_payment","container_payment"]).parse(req.params.kind),pathId.parse(req.params.sourceId)));}catch(e){return failed(res,e);}
});
for(const action of ["preview","prepare"] as const)accountingTaxRouter.post(path+"/sources/"+action,async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();return res.json(await engine.reviewConfiguredSource(pathId.parse(req.params.bookId),scope(req),req.user!.id,source.parse(req.body),action==="prepare"));}catch(e){return failed(res,e);}
});
accountingTaxRouter.post(path+"/journals/:journalId/post",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();const body=z.object({reason:z.string().trim().min(1).max(2000)}).strict().parse(req.body);
    return res.json(await engine.postConfiguredSource(pathId.parse(req.params.bookId),scope(req),req.user!.id,pathId.parse(req.params.journalId),body.reason));}catch(e){return failed(res,e);}
});
accountingTaxRouter.get(path+"/journals/:journalId",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();return res.json(await engine.configuredJournal(pathId.parse(req.params.bookId),scope(req),req.user!.id,pathId.parse(req.params.journalId)));}catch(e){return failed(res,e);}
});
// Retest batch 7 (fix 28, RT-46): list invoices, duty payments and container cost payments
// in this branch that are not in the books yet (or are prepared and waiting for a second
// accountant). taxWorkspace runs first so the caller's read right in this book branch is checked.
export const WAITING_SQL=`
 WITH j AS (SELECT event_key,status,id,prepared_by FROM accounting_journals WHERE book_id=$1 AND branch_id=$2 AND event_key LIKE 'source:%')
 SELECT * FROM (
  SELECT 'invoice' AS kind,i.id,coalesce(i.invoice_number,'Invoice #'||i.id) AS label,i.total::text AS amount,
    to_char(i.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos','YYYY-MM-DD') AS date,NULL::text AS section,
    j.status AS "journalStatus",j.id AS "journalId",j.prepared_by AS "preparedBy"
  FROM invoices i LEFT JOIN j ON j.event_key='source:invoice:'||i.id||':v1'
  WHERE i.branch_id=$2 AND i.status IN ('sent','partial','paid','overdue','written_off')
    AND (i.created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date>=$3::date
  UNION ALL
  SELECT 'duty_payment',d.id,coalesce(c.container_number,c.bl_number,'Container')||CASE WHEN d.entry_type='reversal' THEN ' duty reversal' ELSE ' duty' END
    ||coalesce(' ('||d.reference||')',''),d.amount::text,to_char(d.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos','YYYY-MM-DD'),NULL,j.status,j.id,j.prepared_by
  FROM duty_payment_transactions d JOIN containers c ON c.id=d.container_id LEFT JOIN j ON j.event_key='source:duty_payment:'||d.id||':v1'
  WHERE d.branch_id=$2 AND (d.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date>=$3::date
  UNION ALL
  SELECT 'container_payment',p.id,coalesce(c.container_number,c.bl_number,'Container')||' '||coalesce(p.section,'cost')||coalesce(' ('||p.reference||')',''),
    p.amount::text,to_char(p.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos','YYYY-MM-DD'),p.section,j.status,j.id,j.prepared_by
  FROM container_expense_payments p JOIN containers c ON c.id=p.container_id LEFT JOIN j ON j.event_key='source:container_payment:'||p.id||':v1'
  WHERE p.branch_id=$2 AND p.section IN ('shipping','terminal','delivery','operations')
    AND (p.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date>=$3::date
 ) w WHERE "journalStatus" IS NULL OR "journalStatus"='draft' ORDER BY date,kind,id LIMIT 301`;
accountingTaxRouter.get(path+"/waiting",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();const bookId=pathId.parse(req.params.bookId),branchId=scope(req);
    const workspace=await engine.taxWorkspace(bookId,branchId,req.user!.id);
    const rows=(await pool.query(WAITING_SQL,[bookId,branchId,workspace.book.cutoverDate])).rows;
    return res.json({items:rows.slice(0,300),truncated:rows.length>300});}catch(e){return failed(res,e);}
});

// Retest batch 6 (RT-47/RT-8): add a ledger line (for example one per bank) to the chart.
// NativeAccounting.addAccount requires the "configure" right in every branch of the book
// and records the change in the accounting audit.
accountingTaxRouter.post(path+"/accounts",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();const body=z.object({code:z.string().trim().min(1).max(20),name:z.string().trim().min(1).max(200),
      category:z.enum(["asset","liability","equity","income","expense"])}).strict().parse(req.body);
    const bookId=pathId.parse(req.params.bookId),branchId=scope(req);
    const taken=(await pool.query("SELECT 1 FROM accounting_accounts WHERE book_id=$1 AND lower(trim(code))=lower($2)",[bookId,body.code])).rows[0];
    if(taken)return res.status(409).json({error:`Code ${body.code} is already used in this book. Choose another code.`,code:"DUPLICATE_ACCOUNT_CODE"});
    const id=await engine.addAccount(bookId,branchId,req.user!.id,body.code,body.name,body.category);
    return res.status(201).json({id});}catch(e){return failed(res,e);}
});
accountingTaxRouter.get(path+"/register",async(req:AuthRequest,res)=>{
  try{requireAccountingEnabled();const branch=scope(req,true);
    return res.json(await engine.taxRegister(pathId.parse(req.params.bookId),branch,req.user!.id,String(req.query.from),String(req.query.to)));}catch(e){return failed(res,e);}
});
