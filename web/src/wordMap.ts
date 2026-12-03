// Mirrors the API's WordMap record (api/.../extraction/WordMap.java).

export type DocumentKind = "TEXT_PDF" | "SCANNED_PDF" | "IMAGE" | "XLSX" | "PASTED_TEXT";

/** Fractions of the page width and height, origin top-left. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Word {
  text: string;
  box: Box | null;
  cellRef: string | null;
  charStart: number | null;
  charEnd: number | null;
  confidence: number | null;
}

export interface Page {
  pageNo: number;
  sheetName: string | null;
  words: Word[];
}

export interface WordMap {
  kind: DocumentKind;
  pages: Page[];
  millis: number;
}

export async function extract(file: File): Promise<WordMap> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/v1/spike/extract", { method: "POST", body });
  if (!res.ok) {
    throw new Error(`Extraction failed (${res.status})`);
  }
  return res.json();
}
