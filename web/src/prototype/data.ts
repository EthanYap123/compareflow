// Prototype data, taken from the fake quote set (testdata/quotes). Fictional companies only.

export type Status = "draft" | "collecting" | "pending_approval" | "changes_requested" | "approved" | "rejected" | "closed";

export const STATUS_LABEL: Record<Status, string> = {
  draft: "Draft",
  collecting: "Collecting quotes",
  pending_approval: "Waiting for approval",
  changes_requested: "Sent back for changes",
  approved: "Approved",
  rejected: "Rejected",
  closed: "Closed",
};

export interface RequestRow {
  id: string;
  title: string;
  requester: string;
  status: Status;
  quotes: number;
  updated: string;
  amount?: string;
}

export const REQUESTS: RequestRow[] = [
  { id: "c", title: "Cement, sand and rebar for Block 12 renovation", requester: "Raj Kumar", status: "pending_approval", quotes: 3, updated: "3 Dec, 10:42", amount: "2,801.00" },
  { id: "b", title: "Coffee, milk and sugar for December", requester: "Mei Ling", status: "collecting", quotes: 2, updated: "2 Dec, 16:05" },
  { id: "a", title: "Gloves, masks and swabs restock", requester: "Mei Ling", status: "approved", quotes: 3, updated: "28 Nov, 09:13", amount: "299.75" },
  { id: "d", title: "Replacement chiller for kitchen", requester: "Raj Kumar", status: "changes_requested", quotes: 2, updated: "27 Nov, 14:30" },
  { id: "e", title: "Printer toner, Q1", requester: "Mei Ling", status: "draft", quotes: 0, updated: "25 Nov, 11:00" },
];

export const UNITS = ["kg", "g", "ton", "bag", "pc", "box", "carton", "litre"];

export interface Item {
  name: string;
  quantity: string;
  unit: string;
}

export const REQUEST_C = {
  title: "Cement, sand and rebar for Block 12 renovation",
  items: [
    { name: "Portland cement", quantity: "4000", unit: "kg" },
    { name: "Washed sand", quantity: "10000", unit: "kg" },
    { name: "Rebar T12", quantity: "1500", unit: "kg" },
  ] as Item[],
  quotes: [
    { id: "c1", supplier: "Kranji Rock Building Supplies Pte Ltd", source: "Text PDF", state: "3 lines filled, all values traced" },
    { id: "c2", supplier: "Straits Cargo Materials Pte Ltd", source: "Text PDF, USD", state: "3 lines filled, rate 1.3500 (override)" },
    { id: "c3", supplier: "Seletar Hardware & Aggregates", source: "Scanned PDF, OCR 96%", state: "3 lines filled, 1 check flagged" },
  ],
};

/** Comparison for scenario C, in SGD per kg, before GST (the company is GST-registered). */
export const COMPARISON = {
  suppliers: [
    { id: "c1", name: "Kranji Rock", landed: "2,801.00", items: "2,681.00", delivery: "120.00", printed: "S$3,053.09", rank: 1, flags: 0 },
    { id: "c2", name: "Straits Cargo", landed: "2,821.50", items: "2,619.00", delivery: "202.50", printed: "US$2,278.10", rank: 2, flags: 0, note: "USD at 1.3500" },
    { id: "c3", name: "Seletar Hardware", landed: "2,842.00", items: "2,592.00", delivery: "250.00", printed: "S$3,075.28", rank: 3, flags: 1 },
  ],
  rows: [
    { item: "Portland cement", qty: "4,000 kg", prices: ["0.1440", "0.1485", "0.1380"], cheapest: 2 },
    { item: "Washed sand", qty: "10,000 kg", prices: ["0.0380", "0.0365", "0.0360"], cheapest: 2 },
    { item: "Rebar T12", qty: "1,500 kg", prices: ["1.1500", "1.1070", "1.1200"], cheapest: 1 },
  ],
  flag: { supplier: 2, text: "GST is S$233.28 but 9% of S$2,842.00 is S$255.78. The delivery fee was left out." },
};

export const ROUNDS = [
  { round: 1, by: "Raj Kumar", at: "3 Dec, 10:42", recommended: "Kranji Rock", reason: "Cheapest landed cost. Delivers in 5 working days.", decision: "Waiting" },
];

export interface AuditEvent {
  seq: number;
  at: string;
  who: string;
  action: string;
  detail?: string;
}

export const AUDIT: AuditEvent[] = [
  { seq: 41, at: "3 Dec, 10:42", who: "Raj Kumar", action: "Sent for approval", detail: "Recommended Kranji Rock, S$2,801.00 before GST. Rules met: 3 quotes for S$1,000 or more." },
  { seq: 40, at: "3 Dec, 10:31", who: "Raj Kumar", action: "Confirmed 13 values on Seletar Hardware", detail: "OCR values from the scanned quote, each checked against the page." },
  { seq: 39, at: "3 Dec, 10:20", who: "Raj Kumar", action: "Set exchange rate on Straits Cargo", detail: "1 USD = 1.3500 SGD (override; reference rate was 1.3462)." },
  { seq: 38, at: "3 Dec, 10:02", who: "Raj Kumar", action: "Filled Kranji Rock", detail: "12 values clicked from the quote, 0 typed by hand." },
  { seq: 37, at: "2 Dec, 17:15", who: "Raj Kumar", action: "Added 3 quotes" },
  { seq: 36, at: "2 Dec, 17:02", who: "Raj Kumar", action: "Created the request", detail: "3 items: Portland cement 4,000 kg, washed sand 10,000 kg, rebar T12 1,500 kg." },
  { seq: 35, at: "1 Dec, 09:00", who: "Tan Wei Ming (admin)", action: "Changed an approval rule", detail: "Minimum quotes for S$1,000 or more: 2 → 3." },
];
