import { and, eq, lt } from "drizzle-orm";
import { randomBytes, randomUUID } from "crypto";
import { db } from "./db";
import {
  examLevelEntitlements,
  examPackageOrders,
  examPackages,
  type ExamPackageOrder,
} from "@shared/schema";
import {
  activateEntitlementForPackage,
  getExamPackage,
  listActivePackageIdsForUser,
} from "./examEntitlements";
import { generateUniqueSepayCode } from "./sepay";

const ORDER_TTL_MS = 30 * 60 * 1000;

function generateOrderCode(): string {
  const n = Date.now().toString(36).toUpperCase();
  const r = randomBytes(5).toString("hex").toUpperCase();
  return `EP-${n}-${r}`;
}

export async function expireStaleExamPackageOrders(): Promise<number> {
  const now = new Date();
  const stale = await db
    .select()
    .from(examPackageOrders)
    .where(
      and(
        eq(examPackageOrders.status, "pending"),
        lt(examPackageOrders.expiresAt, now),
      ),
    );

  for (const order of stale) {
    await db
      .update(examPackageOrders)
      .set({ status: "expired", updatedAt: now })
      .where(eq(examPackageOrders.id, order.id));
  }
  return stale.length;
}

async function assertCanPurchasePackage(
  userId: string,
  packageId: string,
): Promise<void> {
  const activeIds = await listActivePackageIdsForUser(userId);
  if (activeIds.includes(packageId)) {
    throw new Error("Bạn đã có quyền gói đề này");
  }

  const [pendingEnt] = await db
    .select()
    .from(examLevelEntitlements)
    .where(
      and(
        eq(examLevelEntitlements.userId, userId),
        eq(examLevelEntitlements.packageId, packageId),
        eq(examLevelEntitlements.status, "pending"),
      ),
    )
    .limit(1);
  if (pendingEnt) {
    throw new Error("Gói đề đang chờ duyệt thanh toán thủ công");
  }

  // Pending orders are reused by createExamPackageOrder (same QR), not rejected here.
}

export async function createExamPackageOrder(input: {
  userId: string;
  packageId: string;
  /** When true (default), require a receiving bank before inserting the order */
  requireBank?: boolean;
}): Promise<{
  order: ExamPackageOrder;
  pkg: NonNullable<Awaited<ReturnType<typeof getExamPackage>>>;
}> {
  await expireStaleExamPackageOrders();

  const pkg = await getExamPackage(input.packageId);
  if (!pkg || !pkg.isActive) {
    throw new Error("Gói đề không tồn tại hoặc đã tắt");
  }
  if (pkg.priceVnd <= 0) {
    throw new Error("Gói đề miễn phí — không cần thanh toán");
  }

  await assertCanPurchasePackage(input.userId, pkg.id);

  if (input.requireBank !== false) {
    const { resolveReceivingBank } = await import("./sepayBank");
    const bank = await resolveReceivingBank("luyenthi");
    if (!bank) {
      throw new Error(
        "Chưa cấu hình STK nhận tiền (SePay / Cpanel). Không tạo đơn.",
      );
    }
  }

  // Reuse open pending for same user+package instead of blocking forever
  const [existingPending] = await db
    .select()
    .from(examPackageOrders)
    .where(
      and(
        eq(examPackageOrders.userId, input.userId),
        eq(examPackageOrders.packageId, pkg.id),
        eq(examPackageOrders.status, "pending"),
      ),
    )
    .limit(1);
  if (existingPending) {
    const [refreshed] = await db
      .update(examPackageOrders)
      .set({
        amountVnd: pkg.priceVnd,
        expiresAt: new Date(Date.now() + ORDER_TTL_MS),
        updatedAt: new Date(),
      })
      .where(eq(examPackageOrders.id, existingPending.id))
      .returning();
    return { order: refreshed ?? existingPending, pkg };
  }

  const sepayCode = await generateUniqueSepayCode();

  const [order] = await db
    .insert(examPackageOrders)
    .values({
      id: randomUUID(),
      code: generateOrderCode(),
      sepayCode,
      userId: input.userId,
      packageId: pkg.id,
      amountVnd: pkg.priceVnd,
      status: "pending",
      expiresAt: new Date(Date.now() + ORDER_TTL_MS),
    })
    .returning();

  return { order, pkg };
}

export async function updateExamPackageOrderPayment(
  orderId: string,
  data: {
    entitlementId?: string;
  },
): Promise<ExamPackageOrder | null> {
  const [row] = await db
    .update(examPackageOrders)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(examPackageOrders.id, orderId))
    .returning();
  return row ?? null;
}

export async function getExamPackageOrderBySepayCode(
  sepayCode: string,
): Promise<ExamPackageOrder | undefined> {
  const code = sepayCode.trim().toUpperCase();
  if (!code) return undefined;
  const [row] = await db
    .select()
    .from(examPackageOrders)
    .where(eq(examPackageOrders.sepayCode, code))
    .limit(1);
  return row;
}

export async function getExamPackageOrderByCode(
  code: string,
): Promise<ExamPackageOrder | undefined> {
  const [row] = await db
    .select()
    .from(examPackageOrders)
    .where(eq(examPackageOrders.code, code))
    .limit(1);
  return row;
}

export async function fulfillExamPackageOrder(
  orderId: string,
): Promise<ExamPackageOrder | null> {
  // Atomic claim — ignore cancelled/expired; idempotent if already paid
  const [claimed] = await db
    .update(examPackageOrders)
    .set({
      status: "paid",
      paidAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(examPackageOrders.id, orderId),
        eq(examPackageOrders.status, "pending"),
      ),
    )
    .returning();

  if (!claimed) {
    const [existing] = await db
      .select()
      .from(examPackageOrders)
      .where(eq(examPackageOrders.id, orderId))
      .limit(1);
    if (existing?.status === "paid") {
      // Retry entitlement if paid claim succeeded earlier but activate failed
      if (!existing.entitlementId) {
        try {
          const ent = await activateEntitlementForPackage({
            userId: existing.userId,
            packageId: existing.packageId,
            reviewedBy: "sepay",
            note: `SePay retry ${existing.code}`,
          });
          const [patched] = await db
            .update(examPackageOrders)
            .set({ entitlementId: ent.id, updatedAt: new Date() })
            .where(eq(examPackageOrders.id, orderId))
            .returning();
          return patched ?? existing;
        } catch (err) {
          console.error(
            "fulfillExamPackageOrder entitlement retry error:",
            err,
          );
        }
      }
      return existing;
    }
    return existing ?? null;
  }

  try {
    const ent = await activateEntitlementForPackage({
      userId: claimed.userId,
      packageId: claimed.packageId,
      reviewedBy: "sepay",
      note: `SePay ${claimed.code}`,
    });
    const [updated] = await db
      .update(examPackageOrders)
      .set({ entitlementId: ent.id, updatedAt: new Date() })
      .where(eq(examPackageOrders.id, orderId))
      .returning();
    return updated ?? claimed;
  } catch (err) {
    console.error("fulfillExamPackageOrder entitlement error:", err);
    return claimed;
  }
}

export async function cancelExamPackageOrder(
  orderId: string,
): Promise<ExamPackageOrder | null> {
  const [claimed] = await db
    .update(examPackageOrders)
    .set({ status: "cancelled", updatedAt: new Date() })
    .where(
      and(
        eq(examPackageOrders.id, orderId),
        eq(examPackageOrders.status, "pending"),
      ),
    )
    .returning();
  if (!claimed) {
    const [existing] = await db
      .select()
      .from(examPackageOrders)
      .where(eq(examPackageOrders.id, orderId))
      .limit(1);
    return existing ?? null;
  }
  return claimed;
}

export async function getExamPackageOrderWithPackage(code: string) {
  const order = await getExamPackageOrderByCode(code);
  if (!order) return undefined;
  const [pkg] = await db
    .select()
    .from(examPackages)
    .where(eq(examPackages.id, order.packageId))
    .limit(1);
  return { order, package: pkg };
}
