"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The marquee: the name between two rows of bulbs, the links under it as foyer signs. */
export function PerdeShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link = "px-3 text-sm text-muted-foreground aria-[current=page]:text-primary";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-14 max-w-[70rem] items-center px-2">
          <ViewLinks venue={venue} view={view} className="flex flex-1" linkClassName={link} />
          <a
            href={home}
            className="font-display flex min-h-11 flex-col items-center justify-center px-2 text-2xl leading-none text-primary"
          >
            {venue.name}
          </a>
          <div className="flex flex-1 items-center justify-end">
            <span className="hidden truncate text-sm text-muted-foreground md:block">
              {headerCenter}
            </span>
            <LanguageLinks venue={venue} view={view} className="flex" linkClassName={link} />
          </div>
        </div>
        <div aria-hidden="true" className="perde-ampul" />
        {place ? <p className="py-1 text-center text-sm md:hidden">{place}</p> : null}
      </header>
      {children}
    </ShellFrame>
  );
}
