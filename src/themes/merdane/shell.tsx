"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The lid of the box: the name in the middle, the links on its two edges, a double rule under. */
export function MerdaneShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-2 text-sm text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";
  return (
    <ShellFrame venue={venue}>
      <header className="merdane-kapak sticky top-0 z-30 bg-background">
        <div className="mx-auto grid h-16 max-w-[72rem] grid-cols-[1fr_auto_1fr] items-center px-2 sm:px-4">
          <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
          <a
            href={home}
            className="flex min-h-11 flex-col items-center justify-center text-center leading-none"
          >
            <span className="font-display text-2xl text-primary sm:text-3xl">
              {venue.name.split(" ")[0]}
            </span>
            <span className="mt-1 max-w-32 truncate text-xs text-muted-foreground sm:max-w-none">
              {place ?? venue.name.split(" ").slice(1).join(" ")}
            </span>
          </a>
          <div className="flex items-center justify-end gap-2">
            <span className="hidden truncate text-sm text-muted-foreground lg:block">
              {headerCenter}
            </span>
            <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
          </div>
        </div>
      </header>
      {children}
    </ShellFrame>
  );
}
