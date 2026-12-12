import type { Express, Request, Response } from "express";
import { z } from "zod";
import {
  addCartItem,
  addCartExamPackage,
  cancelPendingOrder,
  cancelPendingOrdersForCart,
  createClassSession,
  createCourse,
  createPendingOrder,
  deleteClassSession,
  deleteCourse,
  expireStalePendingOrders,
  getCartWithItems,
  getClassSession,
  getOrCreateCart,
  getOrderByCode,
  getOrderBySepayCode,
  getPendingOrderForCart,
  getLatestPendingOrderForUser,
  restoreOrderItemsToCart,
  listClassSessions,
  listCourses,
  listEnrollmentsByClass,
  listOrders,
  markOrderPaid,
  mergeGuestCartIntoUser,
  removeCartItem,
  reviveAndMarkOrderPaid,
  updateClassSession,
  updateCourse,
  getOrderStats,
} from "./commerceStorage";
import { randomUUID } from "crypto";
import { isPortalId, normalizeAllowedPortals, canAccessPortal } from "@shared/portal";
import { resolveCookieDomain } from "@shared/origins";
import {
  accountNumbersMatch,
  buildSepayOrderPayment,
  extractSepayPaymentCode,
  isSepayConfigured,
  isSepayWebhookIpAllowed,
  parseSepayWebhookBody,
  verifySepayWebhookAuth,
} from "./sepay";
import { resolveReceivingBank } from "./sepayBank";
import {
  fulfillExamPackageOrder,
  getExamPackageOrderBySepayCode,
} from "./examPackageCheckout";
import { and, eq } from "drizzle-orm";
import { db } from "./db";
import { paymentWebhookEvents } from "@shared/schema";

type SessionReq = Request & {
  session: Request["session"] & {
    user?: {
      id: string;
      role: string;
      fullName?: string | null;
      email?: string | null;
      phone?: string | null;
      portals?: string[] | null;
    };
    cartGuestToken?: string;
    pendingOrderCode?: string;
  };
};

function publicPendingOrderPayload(
  order: NonNullable<Awaited<ReturnType<typeof getPendingOrderForCart>>>,
) {
  return {
    code: order.code,
    status: order.status,
    totalVnd: order.totalVnd,
    expiresAt: order.expiresAt,
    items: order.items.map((i) => ({
      title: i.title,
      priceVnd: i.priceVnd,
      itemType: i.itemType,
    })),
  };
}

function requireAdminOrManager(req: any, res: any, next: any) {
  const sessionUser = req.session?.user;
  if (!sessionUser || (sessionUser.role !== "manager" && sessionUser.role !== "admin")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.user = sessionUser;
  next();
}

function sessionAllowedPortals(sessionUser: any) {
  return normalizeAllowedPortals(sessionUser?.portals);
}

function denyPortalAccess(res: Response) {
  return res.status(403).json({ message: "Bạn không có quyền truy cập portal này" });
}

function ensureGuestToken(req: SessionReq, res: Response): string {
  if (!req.session.cartGuestToken) {
    req.session.cartGuestToken = randomUUID();
  }
  const cookieDomain = resolveCookieDomain();
  // Mirror to cookie for resilience across session resets / portal hosts
  res.cookie("npc_cart_token", req.session.cartGuestToken, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    secure: process.env.NODE_ENV === "production",
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });
  return req.session.cartGuestToken;
}

function parseCookieToken(req: Request): string | null {
  const raw = req.headers.cookie || "";
  const match = raw.match(/(?:^|;\s*)npc_cart_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function resolveCart(req: SessionReq, res: Response) {
  const userId = req.session?.user?.id || null;
  let guestToken =
    req.session.cartGuestToken || parseCookieToken(req) || null;

  if (!userId && !guestToken) {
    guestToken = ensureGuestToken(req, res);
  } else if (!userId && guestToken) {
    req.session.cartGuestToken = guestToken;
    ensureGuestToken(req, res);
  }

  if (userId && guestToken) {
    try {
      await mergeGuestCartIntoUser(guestToken, userId);
    } catch {
      // ignore merge errors
    }
  }

  const cart = await getOrCreateCart({
    userId,
    guestToken: userId ? null : guestToken,
  });
  return cart;
}

const courseBodySchema = z.object({
  title: z.string().min(1),
  level: z.string().min(1).default("N5"),
  description: z.string().nullable().optional(),
  coverImageUrl: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  portal: z.enum(["group", "huongnghiep", "dichvu", "luyenthi"]).optional(),
});

const classSessionBodySchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1),
  startDate: z.string().datetime().nullable().optional().or(z.string().nullable().optional()),
  endDate: z.string().datetime().nullable().optional().or(z.string().nullable().optional()),
  scheduleText: z.string().nullable().optional(),
  locationNote: z.string().nullable().optional(),
  priceVnd: z.number().int().min(0),
  capacity: z.number().int().min(1).default(10),
  status: z.enum(["draft", "published", "full", "closed"]).optional(),
  portal: z.enum(["group", "huongnghiep", "dichvu", "luyenthi"]).optional(),
});

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Họ tên quá ngắn"),
  phone: z.string().regex(/^[0-9]{10,11}$/, "Số điện thoại không hợp lệ"),
  email: z.string().email("Email không hợp lệ"),
  note: z.string().max(500).optional(),
});

function parseDate(value: unknown): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function registerCommerceRoutes(app: Express) {
  // -------- Public catalog --------
  app.get("/api/courses", async (req, res) => {
    try {
      const allPortals = req.query.all === "1";
      const items = await listCourses({
        publishedOnly: true,
        portal: allPortals ? undefined : req.portal,
      });
      res.json(items);
    } catch (error) {
      console.error("list courses:", error);
      res.status(500).json({ message: "Không tải được khóa học" });
    }
  });

  app.get("/api/class-sessions", async (req, res) => {
    try {
      const courseId =
        typeof req.query.courseId === "string" ? req.query.courseId : undefined;
      const allPortals = req.query.all === "1";
      const items = await listClassSessions({
        courseId,
        publicOnly: true,
        portal: allPortals ? undefined : req.portal,
      });
      res.json(items);
    } catch (error) {
      console.error("list class sessions:", error);
      res.status(500).json({ message: "Không tải được lớp học" });
    }
  });

  app.get("/api/class-sessions/:id", async (req, res) => {
    try {
      const session = await getClassSession(req.params.id);
      if (!session || session.status === "draft") {
        return res.status(404).json({ message: "Không tìm thấy lớp học" });
      }
      res.json(session);
    } catch (error) {
      console.error("get class session:", error);
      res.status(500).json({ message: "Không tải được lớp học" });
    }
  });

  // -------- Admin courses --------
  app.get("/api/admin/courses", requireAdminOrManager, async (req, res) => {
    try {
      const allPortals = req.query.all === "1";
      const portal =
        !allPortals && isPortalId(req.query.portal)
          ? req.query.portal
          : undefined;
      const allowed = sessionAllowedPortals((req as any).user);
      if (allowed && portal && !canAccessPortal(allowed, portal)) {
        return denyPortalAccess(res);
      }
      let courses = await listCourses({ portal });
      if (allowed && allPortals) {
        courses = courses.filter((c) => canAccessPortal(allowed, c.portal));
      }
      res.json(courses);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi tải khóa học" });
    }
  });

  app.post("/api/admin/courses", requireAdminOrManager, async (req, res) => {
    try {
      const body = courseBodySchema.parse(req.body);
      const portal = body.portal || req.portal || "luyenthi";
      if (!canAccessPortal(sessionAllowedPortals((req as any).user), portal)) {
        return denyPortalAccess(res);
      }
      const created = await createCourse({
        ...body,
        portal,
      });
      res.status(201).json(created);
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.errors?.[0]?.message || "Dữ liệu không hợp lệ" });
      }
      console.error(error);
      res.status(500).json({ message: "Không tạo được khóa học" });
    }
  });

  app.put("/api/admin/courses/:id", requireAdminOrManager, async (req, res) => {
    try {
      const body = courseBodySchema.partial().parse(req.body);
      const updated = await updateCourse(req.params.id, body);
      if (!updated) return res.status(404).json({ message: "Không tìm thấy" });
      res.json(updated);
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
      }
      console.error(error);
      res.status(500).json({ message: "Không cập nhật được khóa học" });
    }
  });

  app.delete("/api/admin/courses/:id", requireAdminOrManager, async (req, res) => {
    try {
      const ok = await deleteCourse(req.params.id);
      if (!ok) return res.status(404).json({ message: "Không tìm thấy" });
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Không xóa được khóa học" });
    }
  });

  // -------- Admin class sessions --------
  app.get("/api/admin/class-sessions", requireAdminOrManager, async (req, res) => {
    try {
      const courseId =
        typeof req.query.courseId === "string" ? req.query.courseId : undefined;
      const allPortals = req.query.all === "1";
      const portal =
        !allPortals && isPortalId(req.query.portal)
          ? req.query.portal
          : undefined;
      const allowed = sessionAllowedPortals((req as any).user);
      if (allowed && portal && !canAccessPortal(allowed, portal)) {
        return denyPortalAccess(res);
      }
      let sessions = await listClassSessions({ courseId, portal });
      if (allowed && allPortals) {
        sessions = sessions.filter((s) => canAccessPortal(allowed, s.portal));
      }
      res.json(sessions);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi tải lớp học" });
    }
  });

  app.post("/api/admin/class-sessions", requireAdminOrManager, async (req, res) => {
    try {
      const body = classSessionBodySchema.parse(req.body);
      const portal = body.portal || req.portal || "luyenthi";
      if (!canAccessPortal(sessionAllowedPortals((req as any).user), portal)) {
        return denyPortalAccess(res);
      }
      const created = await createClassSession({
        ...body,
        portal,
        startDate: parseDate(body.startDate) as any,
        endDate: parseDate(body.endDate) as any,
      });
      res.status(201).json(created);
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.errors?.[0]?.message || "Dữ liệu không hợp lệ" });
      }
      console.error(error);
      res.status(500).json({ message: "Không tạo được lớp học" });
    }
  });

  app.put("/api/admin/class-sessions/:id", requireAdminOrManager, async (req, res) => {
    try {
      const body = classSessionBodySchema.partial().parse(req.body);
      const patch: any = { ...body };
      if ("startDate" in body) patch.startDate = parseDate(body.startDate);
      if ("endDate" in body) patch.endDate = parseDate(body.endDate);
      const updated = await updateClassSession(req.params.id, patch);
      if (!updated) return res.status(404).json({ message: "Không tìm thấy" });
      res.json(updated);
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
      }
      console.error(error);
      res.status(500).json({ message: "Không cập nhật được lớp học" });
    }
  });

  app.delete("/api/admin/class-sessions/:id", requireAdminOrManager, async (req, res) => {
    try {
      const ok = await deleteClassSession(req.params.id);
      if (!ok) return res.status(404).json({ message: "Không tìm thấy" });
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Không xóa được lớp học" });
    }
  });

  app.get(
    "/api/admin/class-sessions/:id/enrollments",
    requireAdminOrManager,
    async (req, res) => {
      try {
        res.json(await listEnrollmentsByClass(req.params.id));
      } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Lỗi tải danh sách ghi danh" });
      }
    },
  );

  app.get("/api/admin/orders", requireAdminOrManager, async (req, res) => {
    try {
      await expireStalePendingOrders();
      const status =
        typeof req.query.status === "string" && req.query.status !== "all"
          ? req.query.status
          : undefined;
      const allPortals = req.query.all === "1";
      const portal =
        !allPortals && isPortalId(req.query.portal)
          ? req.query.portal
          : undefined;
      const allowed = sessionAllowedPortals((req as any).user);
      if (allowed && portal && !canAccessPortal(allowed, portal)) {
        return denyPortalAccess(res);
      }
      const limit = Math.min(200, parseInt(String(req.query.limit || "50"), 10) || 50);
      const offset = Math.max(0, parseInt(String(req.query.offset || "0"), 10) || 0);
      const result = await listOrders({ status, limit, offset, portal });
      if (allowed && allPortals) {
        const items = result.items.filter((o) => canAccessPortal(allowed, o.portal));
        return res.json({ items, total: items.length });
      }
      res.json(result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi tải đơn hàng" });
    }
  });

  app.get("/api/admin/orders/stats", requireAdminOrManager, async (req, res) => {
    try {
      await expireStalePendingOrders();
      const fromStr =
        typeof req.query.from === "string" && req.query.from.trim()
          ? req.query.from.trim()
          : undefined;
      const toStr =
        typeof req.query.to === "string" && req.query.to.trim()
          ? req.query.to.trim()
          : undefined;

      let from: Date | undefined;
      let to: Date | undefined;
      if (fromStr) {
        from = new Date(fromStr);
        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({ message: "from không hợp lệ" });
        }
        from.setHours(0, 0, 0, 0);
      }
      if (toStr) {
        to = new Date(toStr);
        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({ message: "to không hợp lệ" });
        }
        to.setHours(23, 59, 59, 999);
      }

      const allPortals = req.query.all === "1";
      let portal =
        !allPortals && isPortalId(req.query.portal)
          ? req.query.portal
          : undefined;
      const allowed = sessionAllowedPortals((req as any).user);
      if (allowed) {
        if (portal && !canAccessPortal(allowed, portal)) {
          return denyPortalAccess(res);
        }
        if (!portal) {
          portal = allowed[0];
        }
      }

      res.json(await getOrderStats({ from, to, portal }));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi tải thống kê đơn hàng" });
    }
  });

  // -------- Cart --------
  app.get("/api/cart", async (req, res) => {
    try {
      const cart = await resolveCart(req as SessionReq, res);
      let full = await getCartWithItems(cart.id);
      let pending = await getPendingOrderForCart(cart.id);
      const sessionReq = req as SessionReq;

      // Recover carts cleared by older checkout (before keep-until-paid)
      if (!pending && (full?.items.length ?? 0) === 0) {
        let orphan =
          (sessionReq.session.pendingOrderCode
            ? await getOrderByCode(sessionReq.session.pendingOrderCode)
            : null) || null;
        if (orphan && orphan.status !== "pending") orphan = null;
        if (!orphan && sessionReq.session?.user?.id) {
          orphan = await getLatestPendingOrderForUser(
            sessionReq.session.user.id,
          );
        }
        if (orphan?.status === "pending") {
          await restoreOrderItemsToCart(orphan.id, cart.id);
          full = await getCartWithItems(cart.id);
          pending = await getPendingOrderForCart(cart.id);
        }
      }

      if (pending) {
        sessionReq.session.pendingOrderCode = pending.code;
      } else if (sessionReq.session.pendingOrderCode) {
        delete sessionReq.session.pendingOrderCode;
      }
      res.json({
        ...(full || { ...cart, items: [], totalVnd: 0 }),
        pendingOrder: pending ? publicPendingOrderPayload(pending) : null,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Không tải được giỏ hàng" });
    }
  });

  app.post("/api/cart/items", async (req, res) => {
    try {
      const classSessionId =
        typeof req.body?.classSessionId === "string"
          ? req.body.classSessionId.trim()
          : "";
      const packageId =
        typeof req.body?.packageId === "string" ? req.body.packageId.trim() : "";

      if (!classSessionId && !packageId) {
        return res
          .status(400)
          .json({ message: "Thiếu classSessionId hoặc packageId" });
      }
      if (classSessionId && packageId) {
        return res.status(400).json({
          message: "Chỉ thêm một loại mục mỗi lần (lớp hoặc gói đề)",
        });
      }

      const cart = await resolveCart(req as SessionReq, res);
      const cancelledCount = await cancelPendingOrdersForCart(cart.id);
      delete (req as SessionReq).session.pendingOrderCode;
      if (packageId) {
        await addCartExamPackage(cart.id, packageId);
      } else {
        await addCartItem(cart.id, classSessionId);
      }
      const full = await getCartWithItems(cart.id);
      res.status(201).json({
        ...(full || { ...cart, items: [], totalVnd: 0 }),
        pendingOrder: null,
        pendingCancelled: cancelledCount > 0,
      });
    } catch (error: any) {
      console.error(error);
      res.status(400).json({ message: error?.message || "Không thêm được vào giỏ" });
    }
  });

  app.delete("/api/cart/items/:id", async (req, res) => {
    try {
      const cart = await resolveCart(req as SessionReq, res);
      const cancelledCount = await cancelPendingOrdersForCart(cart.id);
      delete (req as SessionReq).session.pendingOrderCode;
      await removeCartItem(cart.id, req.params.id);
      const full = await getCartWithItems(cart.id);
      res.json({
        ...(full || { ...cart, items: [], totalVnd: 0 }),
        pendingOrder: null,
        pendingCancelled: cancelledCount > 0,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Không xóa được mục giỏ hàng" });
    }
  });

  // -------- Checkout + SePay QR --------
  app.post("/api/checkout", async (req, res) => {
    try {
      await expireStalePendingOrders();
      const body = checkoutSchema.parse(req.body);
      const sessionUser = (req as SessionReq).session?.user;
      const cart = await resolveCart(req as SessionReq, res);
      const cartFull = await getCartWithItems(cart.id);
      if (cartFull?.hasExamPackages && !sessionUser?.id) {
        return res.status(401).json({
          message: "Cần đăng nhập để thanh toán gói đề trong giỏ hàng",
        });
      }

      const bank = await resolveReceivingBank("luyenthi");
      if (!bank) {
        return res.status(503).json({
          message:
            "Chưa cấu hình STK nhận tiền (SePay). Không tạo đơn thanh toán.",
        });
      }

      const { order, items, reused } = await createPendingOrder({
        cartId: cart.id,
        fullName: body.fullName,
        phone: body.phone,
        email: body.email,
        note: body.note,
        userId: sessionUser?.id || null,
      });

      (req as SessionReq).session.pendingOrderCode = order.code;

      const payment = await buildSepayOrderPayment({
        portal: order.portal || "luyenthi",
        orderCode: order.code,
        sepayCode: order.sepayCode,
        amountVnd: order.totalVnd,
      });

      if (!payment.bankConfigured) {
        return res.status(201).json({
          order,
          items,
          payment,
          reused: !!reused,
          sepayConfigured: isSepayConfigured(),
          message:
            "Đơn đã tạo nhưng chưa có STK nhận tiền (SePay API Access hoặc Cpanel dự phòng).",
        });
      }

      res.status(201).json({
        order,
        items,
        payment,
        reused: !!reused,
        sepayConfigured: isSepayConfigured(),
      });
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.errors?.[0]?.message || "Dữ liệu không hợp lệ" });
      }
      console.error("checkout error:", error);
      res.status(400).json({ message: error?.message || "Không tạo được đơn hàng" });
    }
  });

  // SePay IPN / webhook — paste this URL in SePay dashboard:
  // https://trinhanacademy.com/api/webhooks/sepay
  const handleSepayIpn = async (req: any, res: any) => {
    try {
      // Prefer Express req.ip (respects trust proxy). Avoid raw XFF spoofing.
      const clientIp = String(
        req.ip || req.socket?.remoteAddress || "",
      );
      if (!isSepayWebhookIpAllowed(clientIp)) {
        console.warn("[sepay-webhook] blocked IP", clientIp);
        return res.status(403).json({ success: false });
      }

      if (!verifySepayWebhookAuth(req)) {
        return res.status(401).json({ success: false });
      }

      await expireStalePendingOrders();
      try {
        const { expireStaleExamPackageOrders } = await import(
          "./examPackageCheckout"
        );
        await expireStaleExamPackageOrders();
      } catch {
        // non-fatal
      }

      const payload = parseSepayWebhookBody(req.body);
      if (!payload) {
        return res.status(400).json({ success: false });
      }

      // Gateway IPN: ignore non-paid events but ACK
      if (
        payload.notificationType &&
        payload.notificationType !== "ORDER_PAID"
      ) {
        return res.status(200).json({ success: true });
      }

      if (payload.transferType && payload.transferType !== "in") {
        return res.status(200).json({ success: true });
      }

      const sepayCode = extractSepayPaymentCode(payload);
      const amount =
        typeof payload.transferAmount === "number"
          ? Math.floor(payload.transferAmount)
          : 0;
      if (!sepayCode || amount <= 0) {
        return res.status(200).json({ success: true });
      }

      // Idempotency log — on duplicate still attempt fulfill (mark paid is idempotent)
      let duplicateEvent = false;
      try {
        await db.insert(paymentWebhookEvents).values({
          provider: "sepay",
          externalId: String(payload.id),
          sepayCode,
          amountVnd: amount,
          raw: req.body as object,
        });
      } catch (err: any) {
        const msg = String(err?.message || err || "");
        if (err?.code === "23505" || /duplicate|unique/i.test(msg)) {
          duplicateEvent = true;
        } else {
          throw err;
        }
      }

      const tagEvent = async (orderKind: string, orderId?: string) => {
        if (duplicateEvent) return;
        await db
          .update(paymentWebhookEvents)
          .set({
            orderKind,
            orderId: orderId || null,
          })
          .where(
            and(
              eq(paymentWebhookEvents.provider, "sepay"),
              eq(paymentWebhookEvents.externalId, String(payload.id)),
            ),
          );
      };

      const order = await getOrderBySepayCode(sepayCode);
      if (order) {
        // Validate STK against the portal this order belongs to
        if (payload.accountNumber) {
          const bank = await resolveReceivingBank(order.portal || "luyenthi");
          if (
            bank?.accountNumber &&
            !accountNumbersMatch(payload.accountNumber, bank.accountNumber)
          ) {
            console.warn(
              "[sepay-webhook] accountNumber mismatch for",
              sepayCode,
            );
            await tagEvent("account_mismatch", order.id);
            return res.status(200).json({ success: true });
          }
        }

        if (order.status === "pending") {
          if (order.totalVnd > amount) {
            console.warn(
              "[sepay-webhook] underpay",
              sepayCode,
              amount,
              order.totalVnd,
            );
            await tagEvent("underpay", order.id);
            return res.status(200).json({ success: true });
          }
          await markOrderPaid(order.id);
          await tagEvent("commerce", order.id);
          return res.status(200).json({ success: true });
        }

        if (
          (order.status === "cancelled" || order.status === "expired") &&
          order.totalVnd <= amount
        ) {
          const revived = await reviveAndMarkOrderPaid(order.id);
          if (revived) {
            await tagEvent("commerce_late", order.id);
            return res.status(200).json({ success: true });
          }
          console.warn(
            "[sepay-webhook] late payment unmatched (no capacity)",
            sepayCode,
          );
          await tagEvent("unmatched_late", order.id);
          return res.status(200).json({ success: true });
        }

        await tagEvent("commerce", order.id);
        return res.status(200).json({ success: true });
      }

      const examOrder = await getExamPackageOrderBySepayCode(sepayCode);
      if (examOrder) {
        if (payload.accountNumber) {
          const bank = await resolveReceivingBank("luyenthi");
          if (
            bank?.accountNumber &&
            !accountNumbersMatch(payload.accountNumber, bank.accountNumber)
          ) {
            await tagEvent("account_mismatch", examOrder.id);
            return res.status(200).json({ success: true });
          }
        }

        if (examOrder.status === "pending") {
          if (examOrder.amountVnd > amount) {
            await tagEvent("underpay", examOrder.id);
            return res.status(200).json({ success: true });
          }
          await fulfillExamPackageOrder(examOrder.id);
          await tagEvent("exam_package", examOrder.id);
          return res.status(200).json({ success: true });
        }

        if (
          (examOrder.status === "cancelled" ||
            examOrder.status === "expired") &&
          examOrder.amountVnd <= amount
        ) {
          const { examPackageOrders } = await import("@shared/schema");
          await db
            .update(examPackageOrders)
            .set({ status: "pending", updatedAt: new Date() })
            .where(eq(examPackageOrders.id, examOrder.id));
          await fulfillExamPackageOrder(examOrder.id);
          await tagEvent("exam_package_late", examOrder.id);
          return res.status(200).json({ success: true });
        }

        // Already paid — still retry entitlement if needed
        if (examOrder.status === "paid") {
          await fulfillExamPackageOrder(examOrder.id);
        }
        await tagEvent("exam_package", examOrder.id);
        return res.status(200).json({ success: true });
      }

      console.warn("[sepay-webhook] unmatched code", sepayCode);
      await tagEvent("unmatched");
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error("SePay IPN/webhook error:", error);
      // 500 so SePay retries after transient failures
      return res.status(500).json({ success: false });
    }
  };

  app.post("/api/webhooks/sepay", handleSepayIpn);
  app.post("/api/webhooks/sepay/ipn", handleSepayIpn);
  // Some SePay UIs probe the URL with GET
  app.get("/api/webhooks/sepay", (_req, res) => {
    res.status(200).json({ ok: true, service: "sepay-ipn" });
  });
  app.get("/api/webhooks/sepay/ipn", (_req, res) => {
    res.status(200).json({ ok: true, service: "sepay-ipn" });
  });

  app.get("/api/orders/:code", async (req, res) => {
    try {
      await expireStalePendingOrders();
      const order = await getOrderByCode(req.params.code);
      if (!order) return res.status(404).json({ message: "Không tìm thấy đơn" });

      const sessionUser = (req as SessionReq).session?.user;
      const isAdmin =
        sessionUser &&
        (sessionUser.role === "admin" || sessionUser.role === "manager");
      // Session owner only — never treat query email/phone as auth (PII leak)
      const isOwner = !!(
        sessionUser &&
        order.userId &&
        sessionUser.id === order.userId
      );

      const payment =
        order.status === "pending"
          ? await buildSepayOrderPayment({
              portal: order.portal || "luyenthi",
              orderCode: order.code,
              sepayCode: order.sepayCode,
              amountVnd: order.totalVnd,
            })
          : null;

      const publicPayload = {
        code: order.code,
        sepayCode: order.sepayCode,
        status: order.status,
        totalVnd: order.totalVnd,
        items: order.items.map((i) => ({
          title: i.title,
          priceVnd: i.priceVnd,
          scheduleText: i.scheduleText,
          itemType: i.itemType,
        })),
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        expiresAt: order.expiresAt,
        payment,
      };

      // Polling success page with order code only — minimal payload (no PII)
      if (!isAdmin && !isOwner) {
        return res.json(publicPayload);
      }

      res.json({ ...order, payment });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Lỗi tải đơn hàng" });
    }
  });

  app.post("/api/orders/:code/cancel", async (req, res) => {
    try {
      const order = await getOrderByCode(req.params.code);
      if (!order) return res.status(404).json({ message: "Không tìm thấy đơn" });
      if (order.status !== "pending") {
        return res.status(400).json({ message: "Chỉ hủy được đơn đang chờ thanh toán" });
      }

      const sessionReq = req as SessionReq;
      const sessionUser = sessionReq.session?.user;
      const cart = await resolveCart(sessionReq, res);
      const ownedByCart = order.sourceCartId && order.sourceCartId === cart.id;
      const ownedByUser =
        sessionUser?.id && order.userId && sessionUser.id === order.userId;
      const ownedBySession =
        sessionReq.session.pendingOrderCode === order.code;
      if (!ownedByCart && !ownedByUser && !ownedBySession) {
        return res.status(403).json({ message: "Không có quyền hủy đơn này" });
      }

      const updated = await cancelPendingOrder(order.id);
      delete sessionReq.session.pendingOrderCode;
      const full = await getCartWithItems(cart.id);
      res.json({
        order: updated,
        cart: {
          ...(full || { ...cart, items: [], totalVnd: 0 }),
          pendingOrder: null,
        },
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Không hủy được đơn" });
    }
  });
}
