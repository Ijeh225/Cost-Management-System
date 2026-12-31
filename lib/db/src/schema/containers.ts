import { pgTable, serial, text, boolean, timestamp, integer, numeric, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { clientsTable } from "./clients";
import { shipmentsTable, containerEquipmentTable } from "./shipments";

export const containersTable = pgTable("containers", {
  id: serial("id").primaryKey(),
  branchId: integer("branch_id").notNull().default(1),
  customerName: text("customer_name").notNull(),
  containerNumber: text("container_number").notNull(),
  blNumber: text("bl_number").notNull(),
  // Filled and checked atomically by the shipment identity trigger for all writers.
  shipmentId: integer("shipment_id").references(() => shipmentsTable.id),
  equipmentId: integer("equipment_id").references(() => containerEquipmentTable.id),
  declaration: text("declaration").notNull().default(""),
  size: text("size").notNull().default(""),
  vessel: text("vessel").notNull().default(""),
  status: text("status").notNull().default("pending_verification"),
  verificationOfficerId: integer("verification_officer_id").references(() => usersTable.id),
  verificationOfficerIds: text("verification_officer_ids").notNull().default("[]"),
  berthingOfficerId: integer("berthing_officer_id").references(() => usersTable.id),
  berthingOfficerIds: text("berthing_officer_ids").notNull().default("[]"),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: integer("verified_by").references(() => usersTable.id),
  isLocked: boolean("is_locked").notNull().default(false),
  lockedSections: text("locked_sections").notNull().default("[]"),
  clientId: integer("client_id").references(() => clientsTable.id),
  assignedStaffId: integer("assigned_staff_id").references(() => usersTable.id),
  clearingCharges: numeric("clearing_charges", { precision: 15, scale: 2 }).notNull().default("0"),
  deliveredAt: timestamp("delivered_at"),
  deliveredAtEstimated: boolean("delivered_at_estimated").notNull().default(false),
  stageOwner: text("stage_owner"),
  nextAction: text("next_action"),
  nextActionDueDate: timestamp("next_action_due_date"),
  delayReason: text("delay_reason"),
  deliveryTime: text("delivery_time"),
  deliveryLocation: text("delivery_location"),
  truckNumber: text("truck_number"),
  driverName: text("driver_name"),
  driverPhone: text("driver_phone"),
  dispatchOfficer: text("dispatch_officer"),
  deliveryStatus: text("delivery_status").notNull().default("pending"),
  offloadingConfirmed: boolean("offloading_confirmed").notNull().default(false),
  emptyReturnDueDate: timestamp("empty_return_due_date"),
  emptyReturnDate: timestamp("empty_return_date"),
  // Where the empty went to the shipping line from ("terminal" | "delivery_place")
  // and the shipping line's EIR number; both are needed before a job can close.
  emptyReturnFrom: text("empty_return_from"),
  emptyReturnEir: text("empty_return_eir"),
  paarNumber: text("paar_number"),
  paarOfficer: text("paar_officer"),
  paarReleasedAt: timestamp("paar_released_at"),
  paarDelayReason: text("paar_delay_reason"),
  eta: timestamp("eta"),
  command: text("command"),
  consignee: text("consignee"),
  berthed: boolean("berthed").notNull().default(false),
  berthingConfirmedAt: timestamp("berthing_confirmed_at"),
  berthingConfirmedById: integer("berthing_confirmed_by_id").references(() => usersTable.id),
  // Transire stage tracking
  transireStageOwner: text("transire_stage_owner"),
  expectedTransireDate: timestamp("expected_transire_date"),
  transireReleasedAt: timestamp("transire_released_at"),
  transireDelayReason: text("transire_delay_reason"),
  transireFinalDate: timestamp("transire_final_date"),
  // Shipping / DO stage tracking
  shippingStageOwner: text("shipping_stage_owner"),
  expectedDoDate: timestamp("expected_do_date"),
  doReleasedAt: timestamp("do_released_at"),
  doDelayReason: text("do_delay_reason"),
  doFinalDate: timestamp("do_final_date"),
  // Terminal / TDO stage tracking
  terminalStageOwner: text("terminal_stage_owner"),
  expectedTdoDate: timestamp("expected_tdo_date"),
  tdoReleasedAt: timestamp("tdo_released_at"),
  tdoDelayReason: text("tdo_delay_reason"),
  tdoFinalDate: timestamp("tdo_final_date"),
  // Pullout stage tracking
  pulloutStageOwner: text("pullout_stage_owner"),
  expectedPulloutDate: timestamp("expected_pullout_date"),
  pulloutReleasedAt: timestamp("pullout_released_at"),
  pulloutDelayReason: text("pullout_delay_reason"),
  pulloutFinalDate: timestamp("pullout_final_date"),
  // Final Release (bonded terminal) stage tracking
  expectedReleaseDate: timestamp("expected_release_date"),
  releaseConfirmedAt: timestamp("release_confirmed_at"),
  releaseDelayReason: text("release_delay_reason"),
  releaseFinalDate: timestamp("release_final_date"),
  // Gate-In / Gate-Out tracking (Security personnel)
  gateInDate: timestamp("gate_in_date"),
  gateOutDate: timestamp("gate_out_date"),
  // Empty container return tracking (after delivery, empty box returns to terminal then to port)
  emptyGateInDate: timestamp("empty_gate_in_date"),
  emptyGateOutDate: timestamp("empty_gate_out_date"),
  // Stage timing — set whenever container moves to a new pipeline stage (fixes daysInStage accuracy)
  stageEnteredAt: timestamp("stage_entered_at"),
  // Feature Batch 3: free days typed per job (empty = no countdown).
  shippingFreeDays: integer("shipping_free_days"),
  terminalFreeDays: integer("terminal_free_days"),
  // Early Start authorization (allows operations to begin before documentation completes)
  earlyStartAuthorized: boolean("early_start_authorized").notNull().default(false),
  earlyStartAuthorizedById: integer("early_start_authorized_by_id").references(() => usersTable.id),
  earlyStartAuthorizedAt: timestamp("early_start_authorized_at"),
  earlyStartReason: text("early_start_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [unique("containers_shipment_equipment_unique").on(table.shipmentId, table.equipmentId)]);

export const insertContainerSchema = createInsertSchema(containersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertContainer = z.infer<typeof insertContainerSchema>;
export type Container = typeof containersTable.$inferSelect;
