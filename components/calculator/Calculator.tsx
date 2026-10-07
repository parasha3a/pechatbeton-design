"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { estimate, money, number, type CalculatorResult } from "@/lib/calculator";
import { basePrepTiers, objectTypes, type BasePrepKey, type ObjectTypeKey } from "@/lib/content/pricing";
import { textureCategories, textures } from "@/lib/content/textures";
import { colors } from "@/lib/content/colors";
import { saveLeadTransfer } from "@/lib/leadTransfer";
import { reachGoal } from "@/lib/analytics";

function summaryText(r: CalculatorResult, extra: { objectLabel: string; colorLabel: string; name: string; contact: string; comment: string }) {
  return [
    "Предварительный расчёт — ПечатБетон",
    `Площадь: ${number(r.area)} м²`,
    `Объект: ${extra.objectLabel}`,
    `Фактура: ${r.textureName}`,
    extra.colorLabel ? `Цвет: ${extra.colorLabel}` : "",
    `Подготовка основания: ${r.prepLabel}`,
    `Ориентир бюджета: от ${money(r.total)}`,
    extra.name ? `Имя: ${extra.name}` : "",
    extra.contact ? `Контакт: ${extra.contact}` : "",
    extra.comment ? `Комментарий: ${extra.comment}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function Calculator() {
  const router = useRouter();

  const [area, setArea] = useState(100);
  const [objectType, setObjectType] = useState<ObjectTypeKey>("yard");
  const [prep, setPrep] = useState<BasePrepKey>("ready");
  const [textureSlug, setTextureSlug] = useState(textures[0]!.slug);
  const [colorNumber, setColorNumber] = useState<number | "">("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const [copyFallback, setCopyFallback] = useState("");

  // Pre-fill from the URL after mount (reading it during render would break static prerendering).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const o = params.get("object");
    const p = params.get("pattern") || params.get("texture");
    const c = params.get("color");
    const a = Number(params.get("area"));
    const pr = params.get("prep");
    if (Number.isFinite(a) && a >= 1 && a <= 10000) setArea(a);
    if (pr && basePrepTiers.some((t) => t.key === pr)) setPrep(pr as BasePrepKey);
    if (o && objectTypes.some((t) => t.key === o)) setObjectType(o as ObjectTypeKey);
    if (p && textures.some((t) => t.slug === p)) setTextureSlug(p);
    if (c && colors.some((col) => String(col.number) === c)) setColorNumber(Number(c));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const result = useMemo(() => {
    try {
      return { data: estimate({ area, prep, textureSlug }), error: null as string | null };
    } catch (e) {
      return { data: null as CalculatorResult | null, error: (e as Error).message };
    }
  }, [area, prep, textureSlug]);

  const objectLabel = objectTypes.find((t) => t.key === objectType)?.label ?? "";
  const colorLabel = colorNumber ? colors.find((c) => c.number === colorNumber)?.name ?? "" : "";

  function handleTransfer() {
    if (!result.data) return;
    const summary = summaryText(result.data, { objectLabel, colorLabel, name, contact, comment });
    const ok = saveLeadTransfer({ summary, name, contact, comment });
    if (!ok) {
      setStatus("Браузер не смог сохранить расчёт для перехода. Скопируйте его и вставьте в комментарий формы.");
      setCopyFallback(summary);
      return;
    }
    reachGoal("calc_transfer");
    router.push("/?pb_calc_request=1#pb-main-request");
  }

  async function handleCopy() {
    if (!result.data) return;
    const summary = summaryText(result.data, { objectLabel, colorLabel, name, contact, comment });
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error("no-clipboard");
      await navigator.clipboard.writeText(summary);
      reachGoal("calc_copy");
      setStatus("Расчёт скопирован.");
    } catch {
      setCopyFallback(summary);
      setStatus("Выделите и скопируйте текст расчёта.");
    }
  }

  return (
    <section className="pb-calculator" id="pb-calculator">
      <div className="pb-shell">
        <div className="pb-calc-header">
          <div>
            <p className="pb-kicker">Калькулятор проекта</p>
            <h1 className="pb-h1">
              Ваше пространство.
              <br />
              <span className="pb-accent">Понятный ориентир.</span>
            </h1>
          </div>
          <p>
            Укажите параметры покрытия.
            <br />
            Точный состав работ и стоимость определим после осмотра объекта.
          </p>
        </div>
        <div className="pb-calc-layout">
          <form className="pb-form" noValidate onSubmit={(e) => e.preventDefault()}>
            <div className="pb-form-grid">
              <div className="pb-field pb-field--wide">
                <div className="pb-area-line">
                  <label htmlFor="pb-area">Площадь, м²</label>
                  <input
                    id="pb-area"
                    type="number"
                    min={1}
                    max={10000}
                    step={0.1}
                    inputMode="decimal"
                    value={area}
                    onChange={(e) => setArea(Number(e.target.value) || 0)}
                    aria-describedby="pb-area-help"
                  />
                </div>
                <input
                  type="range"
                  min={1}
                  max={1000}
                  step={1}
                  value={Math.min(1000, Math.max(1, area || 1))}
                  onChange={(e) => setArea(Number(e.target.value))}
                  aria-label="Площадь покрытия, м²"
                />
                <div className="pb-range-labels">
                  <span>1 м²</span>
                  <span>500 м²</span>
                  <span>1 000 м²</span>
                </div>
                <small id="pb-area-help">Для площади больше 1 000 м² введите значение вручную, до 10 000 м².</small>
              </div>

              <div className="pb-field">
                <label htmlFor="pb-object">Тип объекта</label>
                <select id="pb-object" value={objectType} onChange={(e) => setObjectType(e.target.value as ObjectTypeKey)}>
                  {objectTypes.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pb-field">
                <label htmlFor="pb-texture">Фактура</label>
                <select id="pb-texture" value={textureSlug} onChange={(e) => setTextureSlug(e.target.value)}>
                  {textureCategories.map((c) => (
                    <optgroup key={c.key} label={c.label}>
                      {textures
                        .filter((t) => t.category === c.key)
                        .map((t) => (
                          <option key={t.slug} value={t.slug}>
                            {t.name}
                            {t.upcharge ? ` (+${t.upcharge} ₽/м²)` : ""}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="pb-field pb-field--wide">
                <label htmlFor="pb-prep">Состояние основания</label>
                <select id="pb-prep" value={prep} onChange={(e) => setPrep(e.target.value as BasePrepKey)}>
                  {basePrepTiers.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pb-field pb-field--wide">
                <label htmlFor="pb-color">Цвет (по желанию)</label>
                <select id="pb-color" value={colorNumber} onChange={(e) => setColorNumber(e.target.value ? Number(e.target.value) : "")}>
                  <option value="">Подберём вместе</option>
                  {colors.map((c) => (
                    <option key={c.number} value={c.number}>
                      № {c.number} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pb-field pb-field--wide pb-calc-privacy">
                <p>
                  Расчёт выполняется в браузере. Имя и контакт нужны только для дальнейшего обсуждения.{" "}
                  <a href="/privacy">Обработка данных</a>
                </p>
              </div>

              <div className="pb-form-divider">
                <h2>Детали для консультации</h2>
                <span>Необязательно для расчёта</span>
              </div>

              <div className="pb-field">
                <label htmlFor="pb-name">Ваше имя</label>
                <input id="pb-name" autoComplete="given-name" placeholder="Как к вам обращаться" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="pb-field">
                <label htmlFor="pb-contact">Телефон или Telegram</label>
                <input id="pb-contact" autoComplete="tel" placeholder="+7 или @username" maxLength={100} value={contact} onChange={(e) => setContact(e.target.value)} />
              </div>
              <div className="pb-field pb-field--wide">
                <label htmlFor="pb-comment">Комментарий</label>
                <textarea id="pb-comment" placeholder="Город, пожелания по цвету, сроки и особенности участка" maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
            </div>
          </form>

          <aside className="pb-calc-result" aria-label="Результат расчёта">
            <div className="pb-calc-result__top">
              <span>Предварительный бюджет</span>
              <span>Расчёт</span>
            </div>
            <p className="pb-price" aria-live="polite">
              {result.data ? `от ${money(result.data.total)}` : "—"}
            </p>
            <p className="pb-unit-price">{result.data ? `${money(result.data.unit)} / м²` : "Проверьте параметры расчёта"}</p>
            <dl className="pb-calc-summary">
              <div>
                <dt>Площадь</dt>
                <dd>{number(area)} м²</dd>
              </div>
              <div>
                <dt>Объект</dt>
                <dd>{objectLabel}</dd>
              </div>
              <div>
                <dt>Фактура</dt>
                <dd>{result.data?.textureName}</dd>
              </div>
              <div>
                <dt>Цвет</dt>
                <dd>{colorLabel || "Подберём вместе"}</dd>
              </div>
              <div>
                <dt>Основание</dt>
                <dd>{result.data?.prepLabel}</dd>
              </div>
            </dl>
            <button className="pb-btn" type="button" disabled={!result.data} onClick={handleTransfer}>
              Обсудить этот расчёт <span className="pb-arrow" aria-hidden="true">↗</span>
            </button>
            <button className="pb-calc-copy" type="button" disabled={!result.data} onClick={handleCopy}>
              Скопировать расчёт
            </button>
            <p className="pb-small">
              Ориентировочная стоимость зависит от подготовки основания, сложности рисунка и расположения объекта. Расчёт не
              является публичной офертой. Итоговая цена фиксируется в договоре и смете.
            </p>
            {result.error ? (
              <p className="pb-calc-error" role="alert">
                {result.error}
              </p>
            ) : null}
            {status ? (
              <p className="pb-calc-status" role="status">
                {status}
              </p>
            ) : null}
            {copyFallback ? (
              <textarea
                aria-label="Текст расчёта для копирования"
                readOnly
                value={copyFallback}
                style={{ width: "100%", height: 160, marginTop: 16 }}
                onFocus={(e) => e.currentTarget.select()}
              />
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
