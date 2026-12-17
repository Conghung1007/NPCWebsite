import fs from "node:fs";

const src = fs.readFileSync(
  "docs/ecommerce-legal-content-2026-12-17.md",
  "utf8",
);

const pages = [
  {
    slug: "dieu-khoan-dich-vu",
    marker: "## 3. Trang `/dieu-khoan-dich-vu`",
    end: "## 4. Trang",
  },
  {
    slug: "chinh-sach-bao-mat",
    marker: "## 4. Trang `/chinh-sach-bao-mat`",
    end: "## 5. Trang",
  },
  {
    slug: "huong-dan-mua-hang",
    marker: "## 5. Trang `/huong-dan-mua-hang`",
    end: "## 6. Trang",
  },
  {
    slug: "chinh-sach-thanh-toan",
    marker: "## 6. Trang `/chinh-sach-thanh-toan`",
    end: "## 7. Trang",
  },
  {
    slug: "chinh-sach-cung-cap-dich-vu",
    marker: "## 7. Trang `/chinh-sach-cung-cap-dich-vu`",
    end: "## 8. Trang",
  },
  {
    slug: "chinh-sach-hoan-tien",
    marker: "## 8. Trang `/chinh-sach-hoan-tien`",
    end: "## 9. Trang",
  },
  {
    slug: "giai-quyet-khieu-nai",
    marker: "## 9. Trang `/giai-quyet-khieu-nai`",
    end: "## 10. Trang",
  },
  {
    slug: "gioi-thieu",
    marker: "## 10. Trang `/gioi-thieu`",
    end: "## 11.",
  },
];

function extract(marker, end) {
  const i = src.indexOf(marker);
  if (i < 0) throw new Error(`missing ${marker}`);
  const afterHeader = src.indexOf("\n", i) + 1;
  const rest = src.slice(afterHeader);
  const e = rest.indexOf(end);
  if (e < 0) throw new Error(`end missing ${end}`);
  let body = rest.slice(0, e).trim();
  // Drop trailing "Lưu ý:" editor note on about page
  if (marker.includes("gioi-thieu")) {
    const note = body.indexOf("\nLưu ý:");
    if (note >= 0) body = body.slice(0, note).trim();
  }
  return body;
}

const out = {};
for (const p of pages) {
  out[p.slug] = extract(p.marker, p.end);
}

fs.mkdirSync("frontend/src/content", { recursive: true });
const file =
  "/** Auto-extracted from docs/ecommerce-legal-content-2026-12-17.md — do not hand-edit; re-run scripts/extract-legal-bodies.mjs */\n" +
  "export const LEGAL_BODIES: Record<string, string> = " +
  JSON.stringify(out, null, 2) +
  ";\n";
fs.writeFileSync("frontend/src/content/legalBodies.ts", file);
console.log(
  Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])),
);
