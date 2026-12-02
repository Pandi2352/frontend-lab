import { useState, type ReactNode } from "react";
import { HiCheck, HiClipboard } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { inlinePattern, slugify } from "./doc-utils";
import { DocLink } from "./DocLink";
import { useScrollToHash } from "./useScrollToHash";
import { OnThisPage } from "./OnThisPage";

type ChecklistProps = {
  title: string;
  /** Markdown: "# Title", "## Section", "- item", "  - sub-point", plain lines. */
  markdown: string;
};

type Item = {
  text: string;
  /** Indented "  - " lines under the item. */
  subs: string[];
};

type Section = {
  title: string;
  items: Item[];
};

/** Markdown checklist on one screen: sections in columns, plus "Copy markdown". */
export function Checklist({ title, markdown }: ChecklistProps) {
  const { notes, sections } = parse(markdown);
  useScrollToHash(markdown);
  const toc = sections.map((section) => ({
    id: slugify(section.title),
    text: section.title,
    level: 2 as const,
  }));

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          {notes.length > 0 && (
            <p className="text-sm text-slate-500">
              {notes.map((note, index) => (
                <span key={note}>
                  {index > 0 && " · "}
                  {inline(note)}
                </span>
              ))}
            </p>
          )}
        </div>
        <CopyButton text={markdown} />
      </header>

      {/* Full-width list per section; items flow into 2–3 columns on wide screens so the page fills the width.
          Pages with several sections get "On this page" (right column on wide screens, a box on top otherwise). */}
      <div
        className={cn(
          toc.length > 1 && "grid gap-8 xl:grid-cols-[minmax(0,1fr)_13rem]",
        )}
      >
        <div className="min-w-0 space-y-4">
          <OnThisPage items={toc} variant="inline" className="xl:hidden" />
          {sections.map((section) => {
            const nested = section.items.some((item) => item.subs.length);
            return (
              <section
                key={section.title}
                id={slugify(section.title)}
                tabIndex={-1}
                className="scroll-mt-4 rounded-xl border border-slate-200 outline-none"
              >
                <h2 className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 first:rounded-t-xl">
                  {section.title}
                  <span className="rounded-full bg-white px-2 text-xs font-medium text-slate-500 ring-1 ring-slate-200 tabular-nums">
                    {section.items.length}
                  </span>
                </h2>
                <ul
                  className={cn(
                    "columns-1 gap-x-10 px-4 py-3 lg:columns-2",
                    section.items.length > 8 && "2xl:columns-3",
                  )}
                >
                  {section.items.map((item) => (
                    <li
                      key={item.text}
                      className={cn(
                        "flex break-inside-avoid gap-2.5 text-sm leading-6 text-slate-700",
                        nested ? "pb-3" : "pb-1.5",
                      )}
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
              </section>
            );
          })}
        </div>
        <OnThisPage items={toc} className="hidden xl:block" />
      </div>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      leftIcon={status === "copied" ? <HiCheck /> : <HiClipboard />}
      onClick={copy}
    >
      {status === "copied"
        ? "Copied"
        : status === "failed"
          ? "Copy failed"
          : "Copy markdown"}
    </Button>
  );
}

function parse(markdown: string) {
  const notes: string[] = [];
  const sections: Section[] = [];

  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    if (line.startsWith("## ")) {
      sections.push({ title: line.slice(3), items: [] });
    } else if (/^\s+- /.test(line)) {
      sections.at(-1)?.items.at(-1)?.subs.push(line.trim().slice(2));
    } else if (line.startsWith("- ")) {
      sections.at(-1)?.items.push({ text: line.slice(2), subs: [] });
    } else if (line.trim() && !line.startsWith("# ")) {
      notes.push(line.trim());
    }
  }

  return { notes, sections };
}

/** Renders `code`, **bold** and [links](/path) inside a line. */
function inline(text: string): ReactNode[] {
  return text.split(inlinePattern).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <DocLink key={index} href={link[2]}>
          {inline(link[1])}
        </DocLink>
      );
    if (part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {inline(part.slice(2, -2))}
        </strong>
      );
    if (part.startsWith("`") && part.endsWith("`"))
      return (
        <code
          key={index}
          className="rounded bg-slate-100 px-1 font-mono text-[0.85em] text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    return part;
  });
}
