/**
 * Resolve receiving bank account for VietQR.
 * Prefer SePay-linked accounts (Company API Access token) over Cpanel payment_settings.
 */
import { VIETQR_BANKS } from "@shared/paymentSettings";
import type { PaymentSetting } from "@shared/schema";
import { getPaymentSettings, hasBankDisplay } from "./paymentSettings";

export type ReceivingBank = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  source: "sepay" | "env" | "cpanel";
  sepayAccountId?: string;
  /** SePay connection active flag (NAPAS-only accounts may be inactive=false) */
  active?: boolean;
};

type SepayBankAccount = {
  id?: string;
  account_holder_name?: string;
  account_number?: string;
  bank_code?: string;
  bank_short_name?: string;
  bank_full_name?: string;
  active?: number | string | boolean;
  label?: string;
};

let cache: { at: number; accounts: ReceivingBank[] } | null = null;
const CACHE_MS = 5 * 60 * 1000;

function getSepayAccessToken(): string {
  return (
    process.env.SEPAY_ACCESS_TOKEN ||
    process.env.SEPAY_API_TOKEN ||
    ""
  ).trim();
}

/** Token used to list bank accounts (Company → API Access). Not the PG spsk_ secret. */
function resolveBankListToken(): string {
  const access = getSepayAccessToken();
  if (access) return access;
  const key = (process.env.SEPAY_API_KEY || "").trim();
  // Merchant / PG secret (spsk_*) cannot list bank accounts
  if (key && !/^spsk_/i.test(key)) return key;
  return "";
}

function mapBankName(code: string, fallback?: string): string {
  const hit = VIETQR_BANKS.find((b) => b.code === code.toUpperCase());
  return hit?.name || fallback || code;
}

function normalizeAccount(raw: SepayBankAccount): ReceivingBank | null {
  const accountNumber = String(raw.account_number || "").replace(/\s/g, "");
  const accountName = String(raw.account_holder_name || "").trim();
  const bankCode = String(raw.bank_code || "").trim().toUpperCase();
  if (!accountNumber || !accountName || !bankCode) return null;
  return {
    bankCode,
    bankName: mapBankName(bankCode, raw.bank_full_name || raw.bank_short_name),
    accountNumber,
    accountName,
    source: "sepay",
    sepayAccountId: raw.id ? String(raw.id) : undefined,
    active: isActiveFlag(raw.active),
  };
}

function isActiveFlag(active: SepayBankAccount["active"]): boolean {
  return active === 1 || active === "1" || active === true;
}

async function fetchSepayBankAccounts(): Promise<ReceivingBank[]> {
  const token = resolveBankListToken();
  if (!token) return [];

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  // Prefer v2, fall back to v1 list
  try {
    const res = await fetch(
      "https://userapi.sepay.vn/v2/bank-accounts?per_page=50",
      { headers },
    );
    if (res.ok) {
      const body = (await res.json()) as {
        data?: SepayBankAccount[];
      };
      const list = Array.isArray(body.data) ? body.data : [];
      return list.map(normalizeAccount).filter(Boolean) as ReceivingBank[];
    }
  } catch {
    // try v1
  }

  try {
    const res = await fetch("https://my.sepay.vn/userapi/bankaccounts/list", {
      headers,
    });
    if (!res.ok) return [];
    const body = (await res.json()) as {
      bankaccounts?: SepayBankAccount[];
    };
    const list = Array.isArray(body.bankaccounts) ? body.bankaccounts : [];
    return list.map(normalizeAccount).filter(Boolean) as ReceivingBank[];
  } catch {
    return [];
  }
}

async function getCachedSepayBanks(): Promise<ReceivingBank[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.accounts;
  const accounts = await fetchSepayBankAccounts();
  cache = { at: Date.now(), accounts };
  return accounts;
}

export function clearSepayBankCache(): void {
  cache = null;
}

function bankFromEnv(): ReceivingBank | null {
  const bankCode = (process.env.SEPAY_BANK_CODE || "").trim().toUpperCase();
  const accountNumber = (process.env.SEPAY_ACCOUNT_NUMBER || "").replace(
    /\s/g,
    "",
  );
  const accountName = (process.env.SEPAY_ACCOUNT_NAME || "").trim();
  if (!bankCode || !accountNumber || !accountName) return null;
  return {
    bankCode,
    bankName: mapBankName(bankCode, process.env.SEPAY_BANK_NAME),
    accountNumber,
    accountName,
    source: "env",
  };
}

function bankFromCpanel(settings?: PaymentSetting | null): ReceivingBank | null {
  if (!hasBankDisplay(settings) || !settings) return null;
  return {
    bankCode: settings.bankCode.trim().toUpperCase(),
    bankName: settings.bankName || mapBankName(settings.bankCode),
    accountNumber: settings.accountNumber.replace(/\s/g, ""),
    accountName: settings.accountName.trim(),
    source: "cpanel",
  };
}

function pickPreferred(accounts: ReceivingBank[]): ReceivingBank | null {
  if (accounts.length === 0) return null;
  const preferredId = (process.env.SEPAY_BANK_ACCOUNT_ID || "").trim();
  if (preferredId) {
    const hit = accounts.find((a) => a.sepayAccountId === preferredId);
    if (hit) return hit;
  }
  // Prefer API-connected active accounts; fall back to NAPAS-only (active=false)
  const active = accounts.filter((a) => a.active === true);
  return (active[0] || accounts[0]) ?? null;
}

/**
 * Bank used on checkout QR.
 * Order: SePay API → env SEPAY_* → Cpanel payment_settings.
 */
export async function resolveReceivingBank(
  portal = "luyenthi",
): Promise<ReceivingBank | null> {
  const fromApi = pickPreferred(await getCachedSepayBanks());
  if (fromApi) return fromApi;

  const fromEnv = bankFromEnv();
  if (fromEnv) return fromEnv;

  const settings = await getPaymentSettings(portal);
  return bankFromCpanel(settings);
}

export async function getSepayBankStatus(portal = "luyenthi"): Promise<{
  accessTokenConfigured: boolean;
  bank: ReceivingBank | null;
  sepayAccounts: ReceivingBank[];
  cpanelFallback: boolean;
}> {
  const accessTokenConfigured = !!resolveBankListToken();
  const sepayAccounts = accessTokenConfigured
    ? await getCachedSepayBanks()
    : [];
  const bank = await resolveReceivingBank(portal);
  return {
    accessTokenConfigured,
    bank,
    sepayAccounts,
    cpanelFallback: bank?.source === "cpanel",
  };
}
