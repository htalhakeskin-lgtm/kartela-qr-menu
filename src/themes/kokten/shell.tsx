"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The leaf: the bar shares the page's top colour, the name in one heavy rounded word. */
export function KoktenShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "rounded-full px-3 text-sm font-semibold aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-14 max-w-[80rem] items-center px-4">
          <a href={home} className="flex min-h-11 flex-col justify-center leading-none">
            <span className="font-display text-xl font-bold">{venue.name}</span>
            {place ? <span className="text-xs sm:hidden">{place}</span> : null}
          </a>
          <span className="hidden min-w-0 flex-1 truncate px-6 text-sm sm:block">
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
