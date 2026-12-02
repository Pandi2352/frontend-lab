/*
  Renders a docs markdown file as a readable page (no markdown library).
  Supports: # title, intro text, ## / ### sections (with "On this page"), tables, > notes,
  ```text folder trees, ```ts code, "- " lists with "  - " sub-points, --- rules, `code`, **bold**.
  A fence with a path and no body (```ts src/hooks/useDebounce.ts) shows that file from `files`,
  so the page always shows the real, type-checked code.
  Every code block has its own copy button; the header copies the whole markdown.
*/
import type { ReactNode } from "react";
import { HiCodeBracket, HiFolder, HiInformationCircle } from "react-icons/hi2";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/cn";
import { scrollbarThin } from "@/lib/styles";
import { inlinePattern, slugify } from "./doc-utils";
import { DocLink } from "./DocLink";
import { useScrollToHash } from "./useScrollToHash";
import { OnThisPage, type TocItem } from "./OnThisPage";

type Block =
  | { type: "h2" | "h3"; text: string; id: string }
  | { type: "p" | "note"; text: string }
  | { type: "list"; items: { text: string; subs: string[] }[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "code"; lang: string; path?: string; code: string }
  | { type: "hr" };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

function parse(markdown: string, files: Record<string, string>) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let title = "";
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const [lang = "text", path] = line.slice(3).trim().split(/\s+/);
      const code: string[] = [];
      while (++i < lines.length && !lines[i].startsWith("```"))
        code.push(lines[i]);
      const body = code.join("\n");
      // Files may have Windows line endings (\r\n); the line-based coloring needs \n.
      const file = path ? files[path]?.replace(/\r\n/g, "\n") : undefined;
      blocks.push({
        type: "code",
        lang,
        path,
        code: body || (path ? (file ?? `// ${path} not found`) : "").trimEnd(),
      });
    } else if (line.startsWith("# ")) title = line.slice(2);
    else if (line.startsWith("## "))
      blocks.push({
        type: "h2",
        text: line.slice(3),
        id: slugify(line.slice(3)),
      });
    else if (line.startsWith("### "))
      blocks.push({
        type: "h3",
        text: line.slice(4),
        id: slugify(line.slice(4)),
      });
    else if (line.startsWith("> "))
      blocks.push({ type: "note", text: line.slice(2) });
    else if (line.trim() === "---") blocks.push({ type: "hr" });
    else if (line.startsWith("|")) {
      const head = cells(line);
      const rows: string[][] = [];
      i++; // separator row
      while (i + 1 < lines.length && lines[i + 1].startsWith("|"))
        rows.push(cells(lines[++i]));
      blocks.push({ type: "table", head, rows });
    } else if (line.startsWith("- ")) {
      const items = [{ text: line.slice(2), subs: [] as string[] }];
      while (i + 1 < lines.length && /^(\s*)- /.test(lines[i + 1])) {
        const next = lines[++i];
        if (next.startsWith("- "))
          items.push({ text: next.slice(2), subs: [] });
        else items.at(-1)!.subs.push(next.trim().slice(2));
      }
      blocks.push({ type: "list", items });
    } else if (line.trim()) blocks.push({ type: "p", text: line.trim() });
  }
  return { title, blocks };
}

/** `code` and **bold** inside a line. */
function inline(text: string): ReactNode[] {
  // Bold first (it may contain `code`), then code.
  return text.split(inlinePattern).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <DocLink key={i} href={link[2]}>
          {inline(link[1])}
        </DocLink>
      );
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code
          key={i}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {inline(part.slice(2, -2))}
        </strong>
      );
    return part;
  });
}

/** One line of a folder tree: tree lines dim, folders blue, files light, comments grey. */
function TreeLine({ line }: { line: string }) {
  const match = line.match(/^([\s│├└─]*)(\S.*?)?(\s{2,}(.*))?$/);
  const [, branches = "", name = "", , comment] = match ?? [];
  const folder = name.split(" ")[0].endsWith("/");
  return (
    <div className="min-h-5 whitespace-pre">
      <span className="text-slate-600">{branches}</span>
      {name && (
        <span
          className={folder ? "font-semibold text-sky-300" : "text-slate-100"}
        >
          {name}
        </span>
      )}
      {comment && (
        <span className="text-slate-400">
          {"  "}
          {comment}
        </span>
      )}
    </div>
  );
}

/** Plain code: comments grey, strings green, keywords violet (light touch, no highlighter library). */
function CodeLines({ code }: { code: string }) {
  return code.split("\n").map((line, i) => {
    const comment = line.match(/^(\s*)(\/\/.*|\/\*.*|\*.*|\*\/)$/);
    if (comment) {
      return (
        <div key={i} className="min-h-5 whitespace-pre text-slate-500">
          {line}
        </div>
      );
    }
    const parts = line.split(
      /('[^']*'|`[^`]*`|\b(?:import|export|from|const|let|function|return|if|else|type|new|async|await|typeof|for|of)\b)/,
    );
    return (
      <div key={i} className="min-h-5 whitespace-pre text-slate-100">
        {parts.map((part, j) =>
          /^['`]/.test(part) ? (
            <span key={j} className="text-emerald-300">
              {part}
            </span>
          ) : /^(import|export|from|const|let|function|return|if|else|type|new|async|await|typeof|for|of)$/.test(
              part,
            ) ? (
            <span key={j} className="text-violet-300">
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </div>
    );
  });
}

function CodeBlock({
  code,
  lang,
  path,
}: {
  code: string;
  lang: string;
  path?: string;
}) {
  const first = code.split("\n")[0]?.trim() ?? "";
  const tree = lang === "text";
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2">
        {tree ? (
          <HiFolder aria-hidden="true" className="size-4 text-sky-400" />
        ) : (
          <HiCodeBracket aria-hidden="true" className="size-4 text-amber-300" />
        )}
        <span className="font-mono text-xs text-slate-300">
          {path ?? (tree ? first.split(/\s{2,}/)[0] : "")}
        </span>
        <span className="ml-auto text-[11px] tracking-wide text-slate-500 uppercase">
          {lang || "text"}
        </span>
        <CopyButton
          value={code}
          label="Copy"
          size="sm"
          className="text-slate-300 hover:bg-white/10 hover:text-white"
        />
      </div>
      <pre
        tabIndex={0}
        aria-label={tree ? "Folder tree" : `Code${path ? ` of ${path}` : ""}`}
        className={cn(
          "max-h-[32rem] overflow-auto p-4 font-mono text-[12.5px] leading-5 focus-visible:outline-2 focus-visible:outline-sky-400",
          scrollbarThin,
        )}
      >
        {tree ? (
          code.split("\n").map((line, i) => <TreeLine key={i} line={line} />)
        ) : (
          <CodeLines code={code} />
        )}
      </pre>
    </div>
  );
}

export function MarkdownDoc({
  markdown,
  files = {},
}: {
  markdown: string;
  files?: Record<string, string>;
}) {
  const { title, blocks } = parse(markdown, files);
  useScrollToHash(markdown);
  const firstSection = blocks.findIndex((b) => b.type !== "p");
  const intro = blocks
    .slice(0, firstSection)
    .flatMap((b) => (b.type === "p" ? [b] : []));
  const body = blocks.slice(firstSection);
  const tocItems: TocItem[] = blocks.flatMap((b) =>
    b.type === "h2" || b.type === "h3"
      ? [{ id: b.id, text: b.text, level: b.type === "h2" ? 2 : 3 } as const]
      : [],
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          {intro.map((p) => (
            <p key={p.text} className="mt-1 text-sm text-slate-600">
              {inline(p.text)}
            </p>
          ))}
        </div>
        <CopyButton
          value={markdown}
          label="Copy markdown"
          variant="outline"
          size="md"
        />
      </header>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_13rem]">
        <article className="min-w-0 space-y-5">
          <OnThisPage items={tocItems} variant="inline" className="xl:hidden" />
          {body.map((block, i) => {
            switch (block.type) {
              case "h2":
                return (
                  <h2
                    key={i}
                    id={block.id}
                    tabIndex={-1}
                    className="scroll-mt-4 pt-2 text-lg font-semibold text-slate-900 outline-none"
                  >
                    {inline(block.text)}
                  </h2>
                );
              case "h3":
                return (
                  <h3
                    key={i}
                    id={block.id}
                    tabIndex={-1}
                    className="scroll-mt-4 text-base font-semibold text-slate-900 outline-none"
                  >
                    {inline(block.text)}
                  </h3>
                );
              case "note":
                return (
                  <p
                    key={i}
                    className="flex gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-950"
                  >
                    <HiInformationCircle
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-blue-600"
                    />
                    <span>{inline(block.text)}</span>
                  </p>
                );
              case "p":
                return (
                  <p key={i} className="text-sm leading-6 text-slate-700">
                    {inline(block.text)}
                  </p>
                );
              case "hr":
                return <hr key={i} className="border-slate-200" />;
              case "list":
                return (
                  <ul key={i} className="space-y-2">
                    {block.items.map((item) => (
                      <li
                        key={item.text}
                        className="flex gap-2.5 text-sm leading-6 text-slate-700"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-blue-600"
                        />
                        <div className="min-w-0">
                          <span
                            className={
                              item.subs.length
                                ? "font-medium text-slate-900"
                                : undefined
                            }
                          >
                            {inline(item.text)}
                          </span>
                          {item.subs.length > 0 && (
                            <ul className="mt-1 space-y-0.5 border-l border-slate-200 pl-3">
                              {item.subs.map((sub) => (
                                <li
                                  key={sub}
                                  className="text-[13px] leading-5 text-slate-600"
                                >
                                  {inline(sub)}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                );
              case "code":
                return (
                  <CodeBlock
                    key={i}
                    code={block.code}
                    lang={block.lang}
                    path={block.path}
                  />
                );
              case "table":
                return (
                  <div
                    key={i}
                    className={cn(
                      "overflow-x-auto rounded-xl border border-slate-200",
                      scrollbarThin,
                    )}
                  >
                    <table className="w-full text-left text-[13px]">
                      <thead className="bg-slate-50">
                        <tr>
                          {block.head.map((h) => (
                            <th
                              key={h}
                              scope="col"
                              className="border-b border-slate-200 px-3 py-2 font-semibold whitespace-nowrap text-slate-800"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {block.rows.map((row, r) => (
                          <tr
                            key={r}
                            className="align-top hover:bg-slate-50/60"
                          >
                            {row.map((cell, c) => (
                              <td
                                key={c}
                                className={cn(
                                  "px-3 py-2 leading-5 text-slate-700",
                                  c === 0 && "font-medium text-slate-900",
                                )}
                              >
                                {inline(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
            }
          })}
        </article>

        <OnThisPage items={tocItems} className="hidden xl:block" />
      </div>
    </div>
  );
}
