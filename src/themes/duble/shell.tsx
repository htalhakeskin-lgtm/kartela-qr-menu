"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** A black band with the name as wide as a shop sign. */
export function DubleShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-3 text-sm font-semibold aria-[current=page]:bg-primary-foreground aria-[current=page]:text-primary";
  return (
    <ShellFrame venue={venue}>
      <header className="duble-bant sticky top-0 z-30 bg-primary text-primary-foreground">
        <div className="mx-auto flex h-14 max-w-[90rem] items-stretch ps-4">
          <a href={home} className="flex flex-col justify-center leading-none">
            <span className="font-display text-xl">{venue.name.split(" ")[0]}</span>
            {place ? <span className="text-xs sm:hidden">{place}</span> : null}
          </a>
          <span className="hidden min-w-0 flex-1 items-center truncate px-6 text-sm sm:flex">
            {headerCenter}
          </span>
          <span className="flex-1 sm:hidden" />
          <ViewLinks
            venue={venue}
            view={view}
            className="flex items-stretch"
            linkClassName={link}
          />
          <LanguageLinks
            venue={venue}
            view={view}
            className="flex items-stretch"
            linkClassName={link}
          />
        </div>
      </header>
      {children}
    </ShellFrame>
  );
}
