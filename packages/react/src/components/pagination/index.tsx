import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { classNames } from "../../class-names.ts";
import { ChevronLeftIcon, ChevronRightIcon } from "../../generated/icons/index.ts";
import type { Named } from "../../named.ts";

export interface PaginationLabels {
  previous: string;
  next: string;
  /** What a screen reader calls another page. */
  page: (page: number) => string;
  /** The page that is open. On a phone it is written out. */
  current: (page: number, pages: number) => string;
}

export type PaginationProps = Omit<ComponentProps<"nav">, keyof Named | "children"> &
  Named & {
    /** The page that is open. The first is 1. */
    page: number;
    /** How many there are. */
    pages: number;
    /** The address of a page, or the link to it of the app's router. */
    link: (page: number) => string | ReactElement;
    /** The words, in the page's language. */
    labels?: PaginationLabels;
  };

const english: PaginationLabels = {
  previous: "Previous",
  next: "Next",
  page: (page) => `Page ${page}`,
  current: (page, pages) => `Page ${page} of ${pages}`,
};

/**
 * The first page, the last, and the open one with its neighbours. A gap stands for those
 * that are left out. There are always seven, so nothing moves along the line from one
 * page to the next.
 */
function choices(page: number, pages: number): (number | "gap")[] {
  const count = (from: number, length: number) => Array.from({ length }, (_, at) => from + at);
  if (pages <= 7) return count(1, pages);
  if (page <= 4) return [...count(1, 5), "gap", pages];
  if (page > pages - 4) return [1, "gap", ...count(pages - 4, 5)];
  return [1, "gap", ...count(page - 1, 3), "gap", pages];
}

/** Moves through a list that is too long for one page. */
export function Pagination({
  page,
  pages,
  link,
  labels = english,
  className,
  ...props
}: PaginationProps): ReactElement {
  return (
    <nav {...props} className={classNames("ink-pagination", className)}>
      {/* Safari passes by a list without marks, unless it is told that it is one. */}
      <ul role="list">
        {page > 1 && (
          <PageLink to={link(page - 1)} rel="prev">
            <ChevronLeftIcon />
            {labels.previous}
          </PageLink>
        )}
        {choices(page, pages).map((choice, at) =>
          choice === "gap" ? (
            <li key={`gap-${at}`} aria-hidden="true">
              …
            </li>
          ) : (
            <PageLink
              key={choice}
              to={link(choice)}
              aria-current={choice === page ? "page" : undefined}
              aria-label={choice === page ? labels.current(page, pages) : labels.page(choice)}
            >
              <span>{choice}</span>
            </PageLink>
          ),
        )}
        {page < pages && (
          <PageLink to={link(page + 1)} rel="next">
            {labels.next}
            <ChevronRightIcon />
          </PageLink>
        )}
      </ul>
    </nav>
  );
}

interface PageLinkProps extends ComponentProps<"a"> {
  to: string | ReactElement;
  children: ReactNode;
}

function PageLink({ to, ...props }: PageLinkProps): ReactElement {
  const isAddress = typeof to === "string";
  const link = useRender({
    defaultTagName: "a",
    render: isAddress ? undefined : to,
    props: {
      ...props,
      ...(isAddress && { href: to }),
      className: "ink-pagination-link",
    },
  });
  return <li>{link}</li>;
}
