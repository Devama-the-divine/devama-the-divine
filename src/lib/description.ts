export type DescriptionBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&ndash;": "–",
  "&mdash;": "—",
  "&lsquo;": "‘",
  "&rsquo;": "’",
  "&ldquo;": "“",
  "&rdquo;": "”",
  "&hellip;": "…",
  "&middot;": "·",
  "&bull;": "•",
};

function decodeEntities(input: string): string {
  return input
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
      const lower = match.toLowerCase();
      if (HTML_ENTITIES[lower]) return HTML_ENTITIES[lower];
      if (code.startsWith("#x") || code.startsWith("#X")) {
        const cp = Number.parseInt(code.slice(2), 16);
        return Number.isFinite(cp) ? String.fromCodePoint(cp) : match;
      }
      if (code.startsWith("#")) {
        const cp = Number.parseInt(code.slice(1), 10);
        return Number.isFinite(cp) ? String.fromCodePoint(cp) : match;
      }
      return match;
    });
}

/**
 * Removes emojis, pictographs, decorative symbols, and leftover variation
 * selectors while preserving letters, numbers, currency (₹), and punctuation.
 */
export function stripEmojis(input: string): string {
  return input
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\u{1F1E6}-\u{1F1FF}]/gu, "") // regional indicator flags
    .replace(/[\u200D\uFE0E\uFE0F\u20E3]/gu, "") // ZWJ, variation selectors, keycap
    .replace(/[\u2600-\u27BF]/gu, "") // misc symbols & dingbats
    .replace(/[\u{1F3FB}-\u{1F3FF}]/gu, "") // skin tone modifiers
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function cleanLine(raw: string): string {
  return stripEmojis(raw)
    .replace(/^[\s•·▪▸►◆◇\-–—*]+/, "")
    .trim();
}

function isBulletLine(raw: string): boolean {
  const trimmed = raw.trim();
  if (/^([•·▪▸►◆◇*\-–—]|\d+[.)])\s+/.test(trimmed)) return true;
  // Common Shopify pattern: line starts with an emoji followed by a short point
  return /^\p{Extended_Pictographic}/u.test(trimmed) && trimmed.length < 140;
}

function isHeadingLine(text: string): boolean {
  if (!text || text.length > 72) return false;
  if (text.endsWith(":")) return true;
  const wordCount = text.split(/\s+/).length;
  if (wordCount <= 6 && !/[.!?]$/.test(text) && text === text.toUpperCase() && /[A-Z]/.test(text)) {
    return true;
  }
  return false;
}

function parsePlainText(text: string): DescriptionBlock[] {
  const normalized = text.replace(/\r\n?/g, "\n");
  const rawLines = normalized.split("\n");
  const blocks: DescriptionBlock[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: "list", items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const bullet = isBulletLine(trimmed);
    const cleaned = cleanLine(trimmed);
    if (!cleaned) continue;

    if (bullet && !isHeadingLine(cleaned)) {
      listBuffer.push(cleaned);
      continue;
    }

    flushList();

    if (isHeadingLine(cleaned)) {
      blocks.push({ type: "heading", text: cleaned.replace(/:$/, "").trim() });
    } else {
      blocks.push({ type: "paragraph", text: cleaned });
    }
  }

  flushList();
  return blocks;
}

function parseHtml(html: string): DescriptionBlock[] {
  // Replace structured tags with line markers so we can parse safely without
  // rendering raw HTML (no dangerouslySetInnerHTML).
  const marked = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, inner: string) => {
      return `\n__HEADING__${inner.replace(/<[^>]+>/g, " ")}\n`;
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner: string) => {
      return `\n__ITEM__${inner.replace(/<[^>]+>/g, " ")}\n`;
    })
    .replace(/<\/(p|div|ul|ol|section|article|tr)>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ");

  const decoded = decodeEntities(marked).replace(/\r\n?/g, "\n");
  const lines = decoded.split("\n");
  const blocks: DescriptionBlock[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push({ type: "list", items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    if (trimmed.startsWith("__HEADING__")) {
      flushList();
      const text = cleanLine(trimmed.slice("__HEADING__".length)).replace(/:$/, "").trim();
      if (text) blocks.push({ type: "heading", text });
      continue;
    }

    if (trimmed.startsWith("__ITEM__")) {
      const text = cleanLine(trimmed.slice("__ITEM__".length));
      if (text) listBuffer.push(text);
      continue;
    }

    const bullet = isBulletLine(trimmed);
    const cleaned = cleanLine(trimmed);
    if (!cleaned) continue;

    if (bullet && !isHeadingLine(cleaned)) {
      listBuffer.push(cleaned);
    } else {
      flushList();
      if (isHeadingLine(cleaned)) {
        blocks.push({ type: "heading", text: cleaned.replace(/:$/, "").trim() });
      } else {
        blocks.push({ type: "paragraph", text: cleaned });
      }
    }
  }

  flushList();
  return blocks;
}

/**
 * Parses Shopify product description (HTML preferred, plain text fallback)
 * into clean, emoji-free structured blocks for rendering.
 */
export function parseProductDescription(
  description: string,
  descriptionHtml?: string
): DescriptionBlock[] {
  if (descriptionHtml && descriptionHtml.trim()) {
    const parsed = parseHtml(descriptionHtml);
    if (parsed.length > 0) return parsed;
  }
  return parsePlainText(description || "");
}

/**
 * Returns a clean, concise, emoji-free intro summary for hero / metadata.
 */
export function getDescriptionSummary(
  blocks: DescriptionBlock[],
  maxChars = 220
): string {
  const paragraphs = blocks.filter(
    (b): b is { type: "paragraph"; text: string } => b.type === "paragraph"
  );
  const firstPara =
    paragraphs.find((b) => b.text.length >= 24)?.text ??
    paragraphs[0]?.text ??
    "";

  if (!firstPara) return "";
  if (firstPara.length <= maxChars) return firstPara;

  const cut = firstPara.slice(0, maxChars);
  const lastSentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "));
  if (lastSentenceEnd > maxChars * 0.45) {
    return cut.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : maxChars).trim()}…`;
}
