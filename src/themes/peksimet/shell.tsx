"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The folded top of a paper bag: a zigzag cut edge under the stamped name. */
export function PeksimetShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-2 aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4";
  return (
    <ShellFrame venue={venue}>
      <header className="peksimet-kese sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-[72rem] items-center px-4">
          <a href={home} className="flex min-h-11 flex-col justify-center leading-none">
            <span className="font-display text-xl">{venue.name.split(" ")[0]}</span>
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
