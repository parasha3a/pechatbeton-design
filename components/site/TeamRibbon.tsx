type Member = { name: string; role: string; years: number; text: string };

const yearsLabel = (n: number) =>
  n % 10 === 1 && n % 100 !== 11 ? "год опыта" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "года опыта" : "лет опыта";

// Same live ticker as the reviews row, moving the other way.
// Pauses on hover/focus; with prefers-reduced-motion or few members it is a plain scrollable row.
export function TeamRibbon({ members }: { members: readonly Member[] }) {
  const animated = members.length >= 5;
  const list = animated ? [...members, ...members] : [...members];
  return (
    <div className={`pb-marquee pb-marquee--reverse${animated ? " pb-marquee--live" : ""}`} role="region" aria-label="Команда специалистов" tabIndex={animated ? 0 : undefined}>
      <div className="pb-marquee__track" role="list">
        {list.map((m, i) => (
          <article
            className="pb-person pb-marquee__person"
            role="listitem"
            key={`${m.name}-${i}`}
            aria-hidden={animated && i >= members.length ? true : undefined}
          >
            <div className="pb-person__years">
              {m.years}
              <small>{yearsLabel(m.years)}</small>
            </div>
            <h3>{m.name}</h3>
            <p className="pb-person__role">{m.role}</p>
            <p>{m.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
