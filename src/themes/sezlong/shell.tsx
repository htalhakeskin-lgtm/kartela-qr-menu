"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** A towel laid across the top: wide stripes, big targets. */
export function SezlongShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "rounded-full px-3 text-sm font-semibold sm:px-4 sm:text-base aria-[current=page]:bg-foreground aria-[current=page]:text-background";
  return (
    <ShellFrame venue={venue}>
      <header className="sezlong-havlu sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-[80rem] items-center px-4">
          <a
            href={home}
            className="flex min-h-11 flex-col justify-center leading-none text-primary"
          >
            <span className="font-display text-2xl sm:text-3xl">{venue.name}</span>
            {place ? (
              <span className="text-sm font-semibold text-foreground sm:hidden">{place}</span>
            ) : null}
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
