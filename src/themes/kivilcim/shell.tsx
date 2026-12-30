"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The hood over the grill: soot black, the name in one heavy word. */
export function KivilcimShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link = "px-3 text-sm font-bold text-muted-foreground aria-[current=page]:text-primary";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-14 max-w-[84rem] items-center px-4">
          <a href={home} className="flex min-h-11 items-center gap-3">
            <span className="font-display text-2xl">{venue.name.split(" ")[0]}</span>
            {place ? <span className="text-sm sm:hidden">{place}</span> : null}
          </a>
          <span className="hidden min-w-0 flex-1 truncate px-6 text-sm text-muted-foreground sm:block">
            {headerCenter}
          </span>
          <span className="flex-1 sm:hidden" />
          <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
          <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
        </div>
      </header>
      {children}
    </ShellFrame>
  );
}
