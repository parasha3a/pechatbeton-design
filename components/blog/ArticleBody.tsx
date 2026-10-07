import type { BlogBlock } from "@/lib/content/blog";
import { headingId } from "@/lib/content/blog";
import { RichText } from "@/components/blog/RichText";

export function ArticleBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={i} id={headingId(block.text)}>
                <RichText text={block.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i}>
                <RichText text={block.text} />
              </h3>
            );
          case "ul":
          case "ol": {
            const List = block.type;
            return (
              <List key={i}>
                {block.items.map((item, j) => (
                  <li key={j}>
                    <RichText text={item} />
                  </li>
                ))}
              </List>
            );
          }
          case "table":
            return (
              <div key={i} className="pb-article__table" role="region" aria-label={block.caption ?? "Таблица"} tabIndex={0}>
                <table>
                  {block.caption ? <caption>{block.caption}</caption> : null}
                  <thead>
                    <tr>
                      {block.head.map((h) => (
                        <th key={h} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) =>
                          c === 0 ? (
                            <th key={c} scope="row">
                              <RichText text={cell} />
                            </th>
                          ) : (
                            <td key={c} data-label={block.head[c]}>
                              <RichText text={cell} />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "note":
            return (
              <aside key={i} className="pb-article__note">
                <RichText text={block.text} />
              </aside>
            );
          default:
            return (
              <p key={i}>
                <RichText text={block.text} />
              </p>
            );
        }
      })}
    </>
  );
}
