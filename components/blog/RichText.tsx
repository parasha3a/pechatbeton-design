import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// Renders the tiny inline syntax used in lib/content texts:
// [anchor](/internal/path) or [anchor](https://external) → link, **text** → <strong>.
const TOKEN_SOURCE = String.raw`\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*`;

export function RichText({ text }: { text: string }): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  const token = new RegExp(TOKEN_SOURCE, "g");
  let m: RegExpExecArray | null;
  while ((m = token.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] && m[2]) {
      const href = m[2];
      out.push(
        href.startsWith("/") ? (
          <Link key={m.index} href={href}>
            {m[1]}
          </Link>
        ) : (
          <a key={m.index} href={href} target="_blank" rel="noopener noreferrer">
            {m[1]}
          </a>
        ),
      );
    } else if (m[3]) {
      out.push(<strong key={m.index}>{m[3]}</strong>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}
