import { Link, useParams } from "react-router-dom";
import { MarkdownDoc } from "@/components/docs/MarkdownDoc";

// docs/interview/NN-<slug>.md -> /interview/<slug>
const files = import.meta.glob<string>("@docs/interview/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const pages = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, markdown]) => ({
    slug: path
      .split("/")
      .pop()!
      .replace(/^\d+-|\.md$/g, ""),
    markdown,
  }));
const titleOf = (markdown: string) => markdown.match(/^# (.+)$/m)?.[1] ?? "";

export function InterviewPage() {
  const { slug } = useParams();
  const index = pages.findIndex((p) => p.slug === slug);
  const page = pages[index];
  if (!page) {
    return (
      <p className="text-sm text-slate-600">
        This page does not exist.{" "}
        <Link
          to={`/interview/${pages[0].slug}`}
          className="font-medium text-blue-700 hover:underline"
        >
          Go to the first topic
        </Link>
      </p>
    );
  }
  const prev = pages[index - 1];
  const next = pages[index + 1];
  const link =
    "rounded-md px-2 py-1 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600";
  return (
    <div className="space-y-6">
      <MarkdownDoc markdown={page.markdown} />
      <nav
        aria-label="Interview topics"
        className="flex justify-between gap-3 border-t border-slate-200 pt-3"
      >
        {prev ? (
          <Link to={`/interview/${prev.slug}`} className={link}>
            ← {titleOf(prev.markdown)}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/interview/${next.slug}`} className={link}>
            {titleOf(next.markdown)} →
          </Link>
        )}
      </nav>
    </div>
  );
}
