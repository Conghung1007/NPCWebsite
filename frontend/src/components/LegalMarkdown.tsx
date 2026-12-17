import { Fragment, type ReactNode } from "react";
import { Link } from "wouter";

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) {
      nodes.push(text.slice(last, m.index));
    }
    const raw = m[0];
    if (raw.startsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${i++}`}>{raw.slice(2, -2)}</strong>,
      );
    } else {
      const label = m[2];
      const href = m[3];
      if (href.startsWith("/") && !href.startsWith("//")) {
        nodes.push(
          <Link
            key={`${keyPrefix}-a-${i++}`}
            href={href}
            className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
          >
            {label}
          </Link>,
        );
      } else {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${i++}`}
            href={href}
            className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {label}
          </a>,
        );
      }
    }
    last = m.index + raw.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function LegalMarkdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];
  let listOrdered = false;
  let para: string[] = [];
  let key = 0;

  const flushPara = () => {
    if (!para.length) return;
    const text = para.join(" ").trim();
    para = [];
    if (!text) return;
    blocks.push(
      <p key={`p-${key++}`} className="text-[15px] leading-relaxed text-neutral-700">
        {renderInline(text, `p${key}`)}
      </p>,
    );
  };

  const flushList = () => {
    if (!listItems.length) return;
    const items = listItems;
    const ordered = listOrdered;
    listItems = [];
    listOrdered = false;
    const ListTag = ordered ? "ol" : "ul";
    blocks.push(
      <ListTag
        key={`list-${key++}`}
        className={
          ordered
            ? "list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-neutral-700"
            : "list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-neutral-700"
        }
      >
        {items.map((item, idx) => (
          <li key={idx}>{renderInline(item, `li${key}-${idx}`)}</li>
        ))}
      </ListTag>,
    );
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushPara();
      flushList();
      continue;
    }

    if (/^#{1,3}\s/.test(trimmed)) {
      flushPara();
      flushList();
      const level = trimmed.match(/^#+/)![0].length;
      const text = trimmed.replace(/^#{1,3}\s+/, "");
      if (level === 1) {
        blocks.push(
          <h1
            key={`h-${key++}`}
            className="font-serif text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl"
          >
            {renderInline(text, `h1${key}`)}
          </h1>,
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={`h-${key++}`}
            className="mt-2 border-b border-neutral-200 pb-2 text-lg font-semibold text-neutral-900 sm:text-xl"
          >
            {renderInline(text, `h2${key}`)}
          </h2>,
        );
      } else {
        blocks.push(
          <h3
            key={`h-${key++}`}
            className="text-base font-semibold text-neutral-900"
          >
            {renderInline(text, `h3${key}`)}
          </h3>,
        );
      }
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      flushPara();
      const ordered = /^\d+\.\s+/.test(trimmed);
      if (listItems.length && ordered !== listOrdered) flushList();
      listOrdered = ordered;
      listItems.push(trimmed.replace(/^([-*]|\d+\.)\s+/, ""));
      continue;
    }

    flushList();
    para.push(trimmed);
  }

  flushPara();
  flushList();

  return (
    <div className="space-y-4 print:space-y-3">
      {blocks.map((b, i) => (
        <Fragment key={i}>{b}</Fragment>
      ))}
    </div>
  );
}
