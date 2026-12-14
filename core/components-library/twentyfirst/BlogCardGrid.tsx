// Clean-room pattern (21st.dev categories: Cards, Images). Original implementation.
import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type BlogPost = {
  title: string;
  excerpt?: string;
  href: string;
  category?: string;
  dateLabel: string;
  readTimeLabel?: string;
  cover?: ReactNode;
};
export type BlogCardGridProps = {
  heading: ReactNode;
  posts: BlogPost[];
  viewAllAction?: { label: string; href: string };
  className?: string;
};

export function BlogCardGrid({ heading, posts, viewAllAction, className }: BlogCardGridProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {viewAllAction ? (
            <a href={viewAllAction.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {viewAllAction.label}<ArrowRight aria-hidden className="size-4" />
            </a>
          ) : null}
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.href}>
              <article className="h-full overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-sm">
                <a href={post.href} className="flex h-full flex-col rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  {post.cover ? <span className="block overflow-hidden">{post.cover}</span> : null}
                  <span className="flex flex-1 flex-col p-5">
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {post.category ? <span className="rounded-full border border-primary-border bg-primary-subtle px-2 py-0.5 font-medium text-primary">{post.category}</span> : null}
                      <time>{post.dateLabel}</time>
                      {post.readTimeLabel ? <span>{post.readTimeLabel}</span> : null}
                    </span>
                    <h3 className="mt-3 text-base font-medium text-pretty text-foreground">{post.title}</h3>
                    {post.excerpt ? <span className="mt-2 text-sm text-pretty text-muted-foreground">{post.excerpt}</span> : null}
                  </span>
                </a>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default BlogCardGrid;
