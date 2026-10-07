type Review = { name: string; text: string; object?: string };

// "Live" ticker: the track is rendered twice and translated by 50% in a CSS loop.
// Pauses on hover/focus; with prefers-reduced-motion (or very few reviews) it is a plain scrollable row.
export function ReviewsMarquee({ reviews }: { reviews: readonly Review[] }) {
  const animated = reviews.length >= 5;
  const list = animated ? [...reviews, ...reviews] : [...reviews];
  return (
    <div className={`pb-marquee${animated ? " pb-marquee--live" : ""}`} aria-label="Отзывы клиентов" role="region" tabIndex={animated ? 0 : undefined}>
      <div className="pb-marquee__track">
        {list.map((r, i) => (
          <figure className="pb-review pb-marquee__item" key={`${r.name}-${i}`} aria-hidden={animated && i >= reviews.length ? true : undefined} style={{ margin: 0 }}>
            <blockquote>{r.text}</blockquote>
            <cite>
              {r.name}
              {r.object ? <span> · {r.object}</span> : null}
            </cite>
          </figure>
        ))}
      </div>
    </div>
  );
}
