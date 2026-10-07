// Yandex.Metrica goals. Create goals with these identifiers (type "JavaScript event")
// in the Metrica counter: lead_submit, calc_transfer, calc_copy, phone_click,
// messenger_click, email_click.
declare global {
  interface Window {
    ym?: (id: string | number, action: string, goal?: string) => void;
  }
}

export const metricaId = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID || "103334625";

export function reachGoal(name: string) {
  try {
    window.ym?.(metricaId, "reachGoal", name);
  } catch {
    // analytics must never break the page
  }
}
