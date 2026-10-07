"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, clearAnalyticsCookies, readConsent, type ConsentState } from "@/lib/consent";
import { metricaId } from "@/lib/analytics";

// Yandex.Metrica is loaded only after the visitor allowed analytics cookies.
export function Analytics() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAllowed(readConsent()?.analytics === true);
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<ConsentState>).detail?.analytics === true;
      setAllowed((prev) => {
        if (prev && !next) {
          clearAnalyticsCookies();
          window.setTimeout(() => location.reload(), 150);
        }
        return next;
      });
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  if (!allowed || !metricaId) return null;
  return (
    <Script id="yandex-metrica" strategy="afterInteractive">
      {`
        (function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
        (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
        ym(${JSON.stringify(metricaId)}, "init", { clickmap:true, trackLinks:true, accurateTrackBounce:true });
      `}
    </Script>
  );
}
