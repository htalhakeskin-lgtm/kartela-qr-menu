"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** Letterhead: the name centred over a hairline, the links under it. */
export function RevakShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-3 text-sm text-muted-foreground aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:underline-offset-8";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto grid h-16 max-w-[72rem] grid-cols-[1fr_auto] items-center px-4 md:grid-cols-[1fr_auto_1fr]">
          <span className="hidden truncate text-sm text-muted-foreground md:block">
            {headerCenter}
          </span>
          <a
            href={home}
            className="flex min-h-11 flex-col justify-center leading-none md:items-center"
          >
            <span className="font-display text-3xl font-semibold text-primary">{venue.name}</span>
            {place ? <span className="text-sm md:hidden">{place}</span> : null}
          </a>
          <span className="flex justify-end">
            <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
            <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
          </span>
        </div>
      </header>
      {children}
    </ShellFrame>
  );
}
