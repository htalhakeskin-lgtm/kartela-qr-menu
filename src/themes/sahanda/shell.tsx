"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The hem of the tablecloth: a plain band with the name on a round napkin label. */
export function SahandaShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "rounded-full px-2 text-sm font-bold sm:px-3 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-16 max-w-[72rem] items-center gap-0.5 px-3 sm:gap-1 sm:px-4">
          <a
            href={home}
            className="flex min-h-11 flex-col justify-center leading-none text-primary"
          >
            <span className="font-display text-3xl font-extrabold">{venue.name}</span>
            {place ? <span className="text-xs sm:hidden">{place}</span> : null}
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
