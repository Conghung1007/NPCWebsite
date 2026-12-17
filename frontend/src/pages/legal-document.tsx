import { Link } from "wouter";
import { LegalMarkdown } from "@/components/LegalMarkdown";
import { resolveLegalEntity } from "@/lib/legalEntity";
import {
  FOOTER_LEGAL_LINKS,
  FOOTER_SUPPORT_LINKS,
  getLegalBody,
  getLegalPage,
} from "@/lib/legalPages";
import { TNJS } from "@/lib/tnjsTheme";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import NotFound from "@/pages/not-found";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export default function LegalDocumentPage({ slug }: { slug: string }) {
  const meta = getLegalPage(slug);
  const body = getLegalBody(slug);
  const { data: groupSettings } = useSiteSettings("group");
  const entity = resolveLegalEntity(groupSettings);

  if (!meta || !body) {
    return <NotFound />;
  }

  const related = [...FOOTER_SUPPORT_LINKS, ...FOOTER_LEGAL_LINKS].filter(
    (p) => p.slug !== slug,
  );

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: `linear-gradient(180deg, ${TNJS.cream} 0%, #ffffff 36%)`,
      }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 print:max-w-none print:px-0 print:py-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Về trang chủ
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="mr-1.5 h-4 w-4" />
            In / Lưu PDF
          </Button>
        </div>

        <article className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none">
          <LegalMarkdown source={body} />
          <p className="mt-8 border-t border-neutral-100 pt-4 text-xs text-neutral-500">
            {entity.companyName} · MST {entity.taxCode} · {entity.phone} ·{" "}
            {entity.email}
          </p>
        </article>

        <aside className="mt-8 print:hidden">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Tài liệu liên quan
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  href={p.path}
                  className="block rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-700 transition-colors hover:border-emerald-300 hover:text-emerald-800"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
