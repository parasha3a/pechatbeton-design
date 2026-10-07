import Link from "next/link";
import { breadcrumbJsonLd, jsonLdScript, type Crumb } from "@/lib/seo";

// items: everything after "Главная"; the last item is the current page.
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ name: "Главная", path: "/" }, ...items];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(all))} />
      <nav className="pb-breadcrumb" aria-label="Хлебные крошки">
        {all.map((crumb, i) => {
          const last = i === all.length - 1;
          return (
            <span key={crumb.path} style={{ display: "contents" }}>
              {last ? <span aria-current="page">{crumb.name}</span> : <Link href={crumb.path}>{crumb.name}</Link>}
              {last ? null : <span aria-hidden="true">/</span>}
            </span>
          );
        })}
      </nav>
    </>
  );
}
