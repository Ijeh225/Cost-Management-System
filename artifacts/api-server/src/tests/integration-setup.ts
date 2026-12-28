// Integration tests may create data. Require a deliberately named database
// variable so a developer cannot accidentally run them against production.
export {};

const databaseUrl = process.env.TEST_DATABASE_URL;

if (!databaseUrl) {
  throw new Error("TEST_DATABASE_URL must be set before running integration tests.");
}

process.env.DATABASE_URL = databaseUrl;
process.env.NODE_ENV = "test";

const { pool } = await import("@workspace/db");
const { ensureInvoicePaymentReversalSchema } = await import("../lib/invoice-payment-reversal-schema.js");
await ensureInvoicePaymentReversalSchema(pool);
const { ensurePaymentClassificationSchema } = await import("../lib/payment-classification-schema.js");
await ensurePaymentClassificationSchema(pool);
const { ensureEmptyReturnSchema } = await import("../lib/empty-return-schema.js");
await ensureEmptyReturnSchema(pool);
const { ensureContainerHoldSchema } = await import("../lib/container-holds.js");
await ensureContainerHoldSchema(pool);
const { ensureShipmentSchema } = await import("../lib/shipment-schema.js");
await ensureShipmentSchema(pool);
