"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** An almanac's running head: name, then the links in one quiet line under a thin rule. */
export function HasatShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-2 text-sm text-muted-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 border-b border-foreground bg-background">
        <div className="mx-auto flex h-14 max-w-[80rem] items-center gap-2 px-4 md:px-8">
          <a href={home} className="font-display flex min-h-11 items-center text-3xl">
            {venue.name}
          </a>
          <span className="min-w-0 flex-1 truncate ps-2 text-sm text-muted-foreground">
            {place ? <span className="sm:hidden">{place}</span> : null}
            <span className="hidden sm:inline">{headerCenter}</span>
          </span>
          <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
          <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
        </div>
      </header>
      {children}
    </ShellFrame>
  );
}
