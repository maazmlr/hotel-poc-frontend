/** Pure parsing of assistant replies: paragraphs, simple lists and **bold**. */

export type Block =
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; items: string[] };

const LIST_ITEM = /^\s*[-*•]\s+(.*)$/;

export function parseReply(text: string): Block[] {
  const blocks: Block[] = [];
  let current: Block | null = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) {
      current = null;
      continue;
    }
    const item = LIST_ITEM.exec(line);
    if (item) {
      if (current?.type !== "list") blocks.push((current = { type: "list", items: [] }));
      current.items.push(item[1]);
    } else {
      if (current?.type !== "paragraph") blocks.push((current = { type: "paragraph", lines: [] }));
      current.lines.push(line);
    }
  }
  return blocks;
}

/** Odd entries are bold. Unmatched asterisks stay literal. */
export function splitBold(text: string): string[] {
  return text.split(/\*\*(?=\S)([^*]+?)(?<=\S)\*\*/);
}

// UUID, email, ISO date, "10 Jan 2027", phone number: all left-to-right runs.
const LTR_RUN =
  /([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\d{4}-\d{2}-\d{2}|\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?: \d{4})?|\+?\d[\d ()-]{6,}\d)/gi;

/** True when Arabic-script letters outnumber Latin letters, ignoring LTR runs. */
export function isRtl(raw: string): boolean {
  // A booking reference or email must not turn a short Urdu reply left-to-right.
  const text = raw.replace(LTR_RUN, " ");
  const arabic = text.match(/(?=\p{L})\p{Script=Arabic}/gu)?.length ?? 0;
  const latin = text.match(/(?=\p{L})\p{Script=Latin}/gu)?.length ?? 0;
  return arabic > latin;
}

/** Odd entries must be isolated as left-to-right inside right-to-left text. */
export function splitLtrRuns(text: string): string[] {
  return text.split(LTR_RUN);
}
