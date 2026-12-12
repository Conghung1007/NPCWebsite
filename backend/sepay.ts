import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { examPackageOrders, orders } from "@shared/schema";
import { buildVietQrImageUrl } from "@shared/paymentSettings";
import type { PaymentDisplayPayload } from "./paymentSettings";
import { resolveReceivingBank } from "./sepayBank";

/** Prefix used in transfer content / SePay payment-code structure. */
export function sepayCodePrefix(): string {
  const raw = (process.env.SEPAY_CODE_PREFIX || "NPC").trim().toUpperCase();
  return raw.replace(/[^A-Z0-9]/g, "").slice(0, 8) || "NPC";
}

export function getSepayWebhookApiKey(): string {
  return (process.env.SEPAY_API_KEY || "").trim();
}

/** Dedicated HMAC secret for bank webhooks (whsec_…). */
export function getSepayWebhookHmacSecret(): string {
  return (process.env.SEPAY_WEBHOOK_SECRET || "").trim();
}

/**
 * Secret used when verifying HMAC.
 * Prefer SEPAY_WEBHOOK_SECRET; fall back to SEPAY_API_KEY only if HMAC secret unset.
 */
export function getSepayWebhookSecret(): string {
  return getSepayWebhookHmacSecret() || getSepayWebhookApiKey();
}

export function isSepayConfigured(): boolean {
  return getSepayWebhookSecret().length > 0;
}

/** Official SePay outbound IPs (webhooks / IPN). https://developer.sepay.vn/vi/dia-chi-ip */
export const SEPAY_OUTBOUND_IPS = [
  "172.236.138.20",
  "172.233.83.68",
  "171.244.35.2",
  "151.158.108.68",
  "151.158.109.79",
  "103.255.238.139",
  "45.57.137.67",
  "2400:8905::2000:8cff:fe98:45cd",
  "2600:3c15::2000:8aff:fedd:874b",
] as const;

function normalizeIp(ip: string): string {
  const raw = ip.trim().toLowerCase();
  if (raw.startsWith("::ffff:")) return raw.slice(7);
  return raw;
}

/**
 * IP allowlist for webhook/IPN.
 * Default ON in production. Set SEPAY_IP_ALLOWLIST=off to disable (local/ngrok).
 * Or SEPAY_IP_ALLOWLIST=ip1,ip2 to extend/replace the built-in list.
 */
export function isSepayWebhookIpAllowed(ip: string | undefined): boolean {
  const mode = (process.env.SEPAY_IP_ALLOWLIST || "").trim().toLowerCase();
  if (mode === "off" || mode === "0" || mode === "false") return true;

  const client = normalizeIp(ip || "");
  if (!client) {
    // Missing IP behind misconfigured proxy — fail closed in production
    return process.env.NODE_ENV !== "production";
  }

  const extras =
    mode && mode !== "on" && mode !== "1" && mode !== "true"
      ? mode.split(/[\s,]+/).map(normalizeIp).filter(Boolean)
      : [];
  const allow = new Set<string>([
    ...SEPAY_OUTBOUND_IPS.map((x) => x.toLowerCase()),
    ...extras,
  ]);
  return allow.has(client);
}

export async function generateUniqueSepayCode(): Promise<string> {
  const prefix = sepayCodePrefix();
  for (let attempt = 0; attempt < 24; attempt++) {
    const code = `${prefix}${randomBytes(4).toString("hex").toUpperCase()}`;
    const [inOrders] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.sepayCode, code))
      .limit(1);
    if (inOrders) continue;
    const [inExam] = await db
      .select({ id: examPackageOrders.id })
      .from(examPackageOrders)
      .where(eq(examPackageOrders.sepayCode, code))
      .limit(1);
    if (inExam) continue;
    return code;
  }
  throw new Error("Không tạo được mã thanh toán SePay duy nhất");
}

export type SepayCheckoutPayment = PaymentDisplayPayload & {
  sepayCode: string;
  amountVnd: number;
  orderCode: string;
  sepayConfigured: boolean;
  bankConfigured: boolean;
};

/** QR + bank info for an order; transfer content is exactly sepayCode. */
export async function buildSepayOrderPayment(opts: {
  portal?: string;
  orderCode: string;
  sepayCode: string;
  amountVnd: number;
}): Promise<SepayCheckoutPayment> {
  const portal = opts.portal || "luyenthi";
  const bank = await resolveReceivingBank(portal);
  const bankConfigured = !!bank;
  const transferContent = opts.sepayCode;

  const qrImageUrl =
    bankConfigured && bank
      ? buildVietQrImageUrl({
          bankCode: bank.bankCode,
          accountNumber: bank.accountNumber,
          accountName: bank.accountName,
          amount: opts.amountVnd,
          addInfo: transferContent,
        })
      : null;

  const base: PaymentDisplayPayload = {
    portal,
    bankCode: bank?.bankCode ?? "",
    bankName: bank?.bankName ?? "",
    accountNumber: bank?.accountNumber ?? "",
    accountName: bank?.accountName ?? "",
    transferTemplate: "",
    transferContent,
    configured: bankConfigured,
    qrImageUrl,
  };

  return {
    ...base,
    transferContent,
    qrImageUrl,
    sepayCode: opts.sepayCode,
    amountVnd: opts.amountVnd,
    orderCode: opts.orderCode,
    sepayConfigured: isSepayConfigured(),
    bankConfigured,
  };
}

function safeEqualString(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

function readRawBody(req: { rawBody?: Buffer | string }): string {
  if (typeof req.rawBody === "string") return req.rawBody;
  if (Buffer.isBuffer(req.rawBody)) return req.rawBody.toString("utf8");
  return "";
}

function verifyHmacSignature(
  secret: string,
  signature: string,
  timestampRaw: string,
  rawBody: string,
): boolean {
  const timestamp = Number(timestampRaw);
  if (!Number.isFinite(timestamp) || !rawBody) return false;
  // Reject replay older/newer than 5 minutes
  if (Math.abs(Date.now() / 1000 - timestamp) > 300) return false;

  const expected =
    "sha256=" +
    createHmac("sha256", secret)
      .update(`${timestamp}.${rawBody}`)
      .digest("hex");
  // SePay may send hex in either case
  return (
    safeEqualString(signature, expected) ||
    safeEqualString(signature.toLowerCase(), expected.toLowerCase())
  );
}

/**
 * Auth for SePay notifications:
 * - If SEPAY_WEBHOOK_SECRET set → HMAC-SHA256 required (no API-key bypass)
 * - Else API Key / X-Secret-Key via SEPAY_API_KEY (gateway IPN / legacy)
 */
export function verifySepayWebhookAuth(req: {
  headers: Record<string, unknown>;
  rawBody?: Buffer | string;
}): boolean {
  const hmacSecret = getSepayWebhookHmacSecret();
  const signature = String(
    req.headers["x-sepay-signature"] || req.headers["X-SePay-Signature"] || "",
  ).trim();
  const timestampRaw = String(
    req.headers["x-sepay-timestamp"] || req.headers["X-SePay-Timestamp"] || "",
  ).trim();

  if (hmacSecret) {
    if (!signature || !timestampRaw) return false;
    return verifyHmacSignature(
      hmacSecret,
      signature,
      timestampRaw,
      readRawBody(req),
    );
  }

  // Legacy / gateway IPN: API Key paths only (never treat missing secret as OK)
  const apiKey = getSepayWebhookApiKey();
  if (!apiKey) return false;

  // Optional HMAC if sender still signs with API key as secret
  if (signature && timestampRaw) {
    if (
      verifyHmacSignature(apiKey, signature, timestampRaw, readRawBody(req))
    ) {
      return true;
    }
  }

  const authHeader = String(
    req.headers.authorization || req.headers.Authorization || "",
  ).trim();
  const expectedHeader = `Apikey ${apiKey}`;
  if (authHeader && safeEqualString(authHeader, expectedHeader)) {
    return true;
  }

  const apiKeyHeader = String(
    req.headers["x-api-key"] || req.headers["X-Api-Key"] || "",
  ).trim();
  if (apiKeyHeader && safeEqualString(apiKeyHeader, apiKey)) {
    return true;
  }
  if (authHeader && safeEqualString(authHeader, apiKey)) {
    return true;
  }

  const secretHeader = String(
    req.headers["x-secret-key"] || req.headers["X-Secret-Key"] || "",
  ).trim();
  if (secretHeader && safeEqualString(secretHeader, apiKey)) {
    return true;
  }

  return false;
}

export type SepayWebhookPayload = {
  id: number | string;
  transferType?: string;
  transferAmount?: number;
  code?: string | null;
  content?: string;
  description?: string;
  gateway?: string;
  accountNumber?: string;
  referenceCode?: string;
  /** Gateway IPN only */
  notificationType?: string;
};

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/**
 * Normalize bank webhook, BankHub IPN, and Payment Gateway IPN into one shape.
 */
export function parseSepayWebhookBody(body: unknown): SepayWebhookPayload | null {
  if (!body || typeof body !== "object") return null;
  const data = body as Record<string, unknown>;

  // --- Cổng thanh toán IPN (ORDER_PAID) ---
  if (typeof data.notification_type === "string") {
    const order =
      data.order && typeof data.order === "object"
        ? (data.order as Record<string, unknown>)
        : {};
    const transaction =
      data.transaction && typeof data.transaction === "object"
        ? (data.transaction as Record<string, unknown>)
        : {};
    const externalId =
      asString(transaction.transaction_id) ||
      asString(transaction.id) ||
      asString(order.order_invoice_number) ||
      asString(order.id) ||
      `ipn-${data.timestamp || Date.now()}`;
    return {
      id: externalId,
      notificationType: data.notification_type,
      transferType:
        data.notification_type === "ORDER_PAID" ? "in" : "out",
      transferAmount:
        asNumber(transaction.transaction_amount) ??
        asNumber(order.order_amount),
      code:
        asString(order.order_invoice_number) ||
        asString(order.order_id) ||
        null,
      content: asString(order.order_description),
      description: asString(order.order_description),
    };
  }

  // --- Bank webhook / BankHub (camelCase or snake_case) ---
  const id =
    data.id ??
    data.transaction_id ??
    data.referenceCode ??
    data.reference_code;
  if (id === undefined || id === null) return null;

  const transferTypeRaw =
    asString(data.transferType) || asString(data.transfer_type);
  let transferType = transferTypeRaw;
  if (transferTypeRaw === "credit") transferType = "in";
  if (transferTypeRaw === "debit") transferType = "out";

  return {
    id: id as number | string,
    transferType,
    transferAmount:
      asNumber(data.transferAmount) ?? asNumber(data.amount),
    code:
      data.code === null
        ? null
        : asString(data.code) ||
          asString(data.payment_code) ||
          null,
    content: asString(data.content),
    description: asString(data.description),
    gateway: asString(data.gateway),
    accountNumber:
      asString(data.accountNumber) || asString(data.account_number),
    referenceCode:
      asString(data.referenceCode) || asString(data.reference_code),
  };
}

function isOurSepayCode(raw: string): boolean {
  const prefix = sepayCodePrefix();
  const code = raw.trim().toUpperCase();
  // Must use our prefix — reject arbitrary alphanumeric invoices
  return (
    code.startsWith(prefix) &&
    code.length >= prefix.length + 6 &&
    code.length <= prefix.length + 24 &&
    /^[A-Z0-9]+$/.test(code)
  );
}

/** Extract payment code from webhook `code` or free-text content. */
export function extractSepayPaymentCode(
  payload: SepayWebhookPayload,
): string | null {
  if (payload.code && isOurSepayCode(String(payload.code))) {
    return String(payload.code).trim().toUpperCase();
  }
  const blob = `${payload.code || ""} ${payload.content || ""} ${payload.description || ""}`.toUpperCase();
  const prefix = sepayCodePrefix();
  const re = new RegExp(`\\b(${prefix}[A-Z0-9]{6,24})\\b`);
  const match = blob.match(re);
  return match?.[1] && isOurSepayCode(match[1]) ? match[1] : null;
}

/** Compare STK digits only (ignore spaces / leading zeros variance). */
export function accountNumbersMatch(
  a: string | null | undefined,
  b: string | null | undefined,
): boolean {
  const na = String(a || "").replace(/\D/g, "");
  const nb = String(b || "").replace(/\D/g, "");
  if (!na || !nb) return false;
  return na === nb;
}

export function sepayTransactionKey(id: number | string): string {
  return createHash("sha256").update(`sepay:${id}`).digest("hex").slice(0, 32);
}

/** Public IPN/webhook URL path (production host + this path). */
export const SEPAY_IPN_PATH = "/api/webhooks/sepay";
