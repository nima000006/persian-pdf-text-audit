export const MAX_PDF_BYTES = 16 * 1024 * 1024;
export const MAX_PAGES = 30;
export const MAX_CODEPOINTS = 100_000;

export type TextPart = { str: string; hasEOL?: boolean };
export type Difference = { offset: number; expected: string | null; actual: string | null };
export type Audit = { exact: boolean; expectedLength: number; actualLength: number; firstMismatch: number | null; sameMultiset: boolean; differences: Difference[]; differenceCount: number };

// Keep the order supplied by PDF.js; add only its explicit end-of-line boundaries.
// This is an extraction convention, not a reconstruction of document layout.
export function joinParts(parts: TextPart[]): string {
  return parts.map(part => part.str + (part.hasEOL ? '\n' : '')).join('').replace(/\n$/, '');
}
export function joinPages(pages: string[]): string { return pages.join('\n\n'); }

export function auditText(expected: string, actual: string, maxRows = 80): Audit {
  const a = Array.from(expected), b = Array.from(actual);
  if (a.length > MAX_CODEPOINTS || b.length > MAX_CODEPOINTS) throw new Error(`Text exceeds ${MAX_CODEPOINTS.toLocaleString()} code points.`);
  let firstMismatch: number | null = null, differenceCount = 0;
  const differences: Difference[] = [];
  const counts = new Map<string, number>();
  for (const c of a) counts.set(c,(counts.get(c) ?? 0)+1);
  for (const c of b) counts.set(c,(counts.get(c) ?? 0)-1);
  for (let i=0;i<Math.max(a.length,b.length);i++) {
    if(a[i]!==b[i]) {
      firstMismatch ??= i; differenceCount++;
      if(differences.length < maxRows) differences.push({ offset:i,expected:a[i]??null, actual:b[i]??null });
    }
  }
  return { exact:firstMismatch===null, expectedLength:a.length, actualLength:b.length, firstMismatch, sameMultiset:a.length===b.length && [...counts.values()].every(n=>n===0), differences, differenceCount };
}

const names: Record<string,string> = { ' ':'SPACE','\n':'LF','\r':'CR','\t':'TAB','\u200c':'ZWNJ','\u200d':'ZWJ','\u200e':'LRM','\u200f':'RLM','\u061c':'ALM','\u202a':'LRE','\u202b':'RLE','\u202c':'PDF','\u202d':'LRO','\u202e':'RLO','\u2066':'LRI','\u2067':'RLI','\u2068':'FSI','\u2069':'PDI','\u00a0':'NBSP','\ufeff':'BOM' };
export function showCodePoint(c: string|null): string {
  if (c===null) return '— (missing)';
  return `${names[c] ?? c} · U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4,'0')}`;
}
export function limitPdf(fileSize: number): void {
  if (fileSize <= 0) throw new Error('Empty PDF file.');
  if (fileSize > MAX_PDF_BYTES) throw new Error('PDF exceeds the 16 MiB limit.');
}
