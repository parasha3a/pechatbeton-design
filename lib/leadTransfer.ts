export const LEAD_TRANSFER_KEY = "pb_calc_transfer_v1";
export const LEAD_TRANSFER_TTL_MS = 30 * 60 * 1000;

export type LeadTransferPayload = {
  summary: string;
  name: string;
  contact: string;
  comment: string;
  savedAt: number;
};

export function saveLeadTransfer(payload: Omit<LeadTransferPayload, "savedAt">): boolean {
  try {
    const data: LeadTransferPayload = { ...payload, savedAt: Date.now() };
    sessionStorage.setItem(LEAD_TRANSFER_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function readLeadTransfer(): LeadTransferPayload | null {
  try {
    const raw = sessionStorage.getItem(LEAD_TRANSFER_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as LeadTransferPayload;
    if (!Number.isFinite(data.savedAt) || Date.now() - data.savedAt > LEAD_TRANSFER_TTL_MS) {
      sessionStorage.removeItem(LEAD_TRANSFER_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearLeadTransfer() {
  try {
    sessionStorage.removeItem(LEAD_TRANSFER_KEY);
  } catch {
    // ignore
  }
}
