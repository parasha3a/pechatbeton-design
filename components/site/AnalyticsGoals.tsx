"use client";

import { useEffect } from "react";
import { reachGoal } from "@/lib/analytics";

export function AnalyticsGoals() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("tel:")) reachGoal("phone_click");
      else if (href.startsWith("mailto:")) reachGoal("email_click");
      else if (/^https?:\/\/(t\.me|api\.whatsapp\.com|wa\.me)\//.test(href)) reachGoal("messenger_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
