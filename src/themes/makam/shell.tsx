"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** The wall over the dado: name in the record-sleeve face, links in a second line on phones. */
export function MakamShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "px-3 text-sm text-muted-foreground aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:underline-offset-8";
  return (
    <ShellFrame venue={venue}>
      <header className="makam-duvar sticky top-0 z-30 bg-background">
        <div className="mx-auto flex h-16 max-w-[72rem] items-center px-4">
          <a href={home} className="flex min-h-11 flex-col justify-center leading-none">
            <span className="font-display text-3xl">{venue.name.split(" ")[0]}</span>
            <span className="text-xs text-muted-foreground">
              {place ?? venue.name.split(" ").slice(1).join(" ")}
            </span>
          </a>
          <span className="hidden min-w-0 flex-1 truncate px-6 text-center text-sm text-muted-foreground sm:block">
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
