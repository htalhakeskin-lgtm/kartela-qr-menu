"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** No bar, only four small words over the dark: the counter is the page. */
export function YosunShell({ venue, view, children, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link = "px-2 text-sm font-light text-muted-foreground aria-[current=page]:text-foreground";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 flex h-14 items-center bg-background px-4 md:px-8">
        <a href={home} className="flex min-h-11 items-center gap-3 text-base font-light">
          <span aria-hidden="true" className="yosun-mon" />
          {place ?? venue.name}
        </a>
        <span className="flex-1" />
        <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
        <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
      </header>
      {children}
    </ShellFrame>
  );
}
