import { useEffect } from "react";
import { TNJS_EXTERNAL_URL } from "@/lib/portal";
import { LEGAL_ENTITY } from "@/lib/legalEntity";

/** Legacy path → external TNJS site */
export function RedirectToTnjs() {
  useEffect(() => {
    const t = window.setTimeout(() => {
      window.location.replace(TNJS_EXTERNAL_URL);
    }, 1200);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center"
      role="status"
      aria-label="Đang chuyển tới tnjs.vn"
    >
      <h1 className="font-serif text-2xl font-bold text-neutral-900">
        Đào tạo tiếng Nhật (TNJS)
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-neutral-600">
        Đào tạo tiếng Nhật do Trung Tâm Ngoại Ngữ Trí Nhân thuộc{" "}
        {LEGAL_ENTITY.companyName} cung cấp. Thông tin khóa học tại{" "}
        <a
          href={TNJS_EXTERNAL_URL}
          className="font-medium text-emerald-700 underline underline-offset-2"
        >
          tnjs.vn
        </a>
        ; việc đăng ký và thanh toán khóa học thực hiện theo hướng dẫn trên
        tnjs.vn. Website trinhanacademy.com bán trực tuyến gói đề luyện thi JLPT
        và tiếp nhận yêu cầu tư vấn.
      </p>
      <p className="mt-6 text-xs text-neutral-500">
        Đang chuyển tới tnjs.vn…
      </p>
      <div className="page-loading-hero mt-6" />
    </div>
  );
}
