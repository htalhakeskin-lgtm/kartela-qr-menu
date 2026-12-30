"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The stall's sign over its striped awning. */
export function LivarShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-3 text-sm aria-[current=page]:bg-primary-foreground aria-[current=page]:text-primary";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30">
        <div className="bg-primary text-primary-foreground">
          <div className="mx-auto flex h-14 max-w-[76rem] items-center gap-2 px-4">
            <a href={home} className="flex min-h-11 flex-col justify-center leading-none">
              <span className="font-display text-3xl font-black">{venue.name}</span>
              {place ? <span className="text-xs sm:hidden">{place}</span> : null}
            </a>
            <span className="hidden min-w-0 flex-1 truncate ps-4 text-sm sm:block">
              {headerCenter}
            </span>
            <span className="flex-1 sm:hidden" />
            <ViewLinks venue={venue} view={view} className="flex" linkClassName={link} />
            <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
          </div>
        </div>
      </header>
      <div aria-hidden="true" className="livar-tente" />
      {children}
    </ShellFrame>
  );
}
