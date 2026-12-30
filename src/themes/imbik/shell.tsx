"use client";

import { LanguageLinks, ShellFrame, useShellNav, ViewLinks } from "@/platform/theme/base/shell-nav";
import type { ShellProps } from "@/platform/theme/contract";

/** Three floating labels instead of a bar, like stickers on lab glass. */
export function ImbikShell({ venue, view, children, headerCenter, place }: ShellProps) {
  const { home } = useShellNav(venue, view);
  const link =
    "rounded-full px-2 text-sm sm:px-3 aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground";
  const label = "flex rounded-full bg-surface";
  return (
    <ShellFrame venue={venue}>
      <header className="sticky top-0 z-30 mx-auto flex max-w-[80rem] items-center gap-1.5 px-2 py-2 sm:gap-2 sm:px-3">
        <a
          href={home}
          className={`${label} font-display min-h-11 flex-col justify-center px-3 text-lg leading-none font-extrabold sm:px-4`}
        >
          {venue.name}
          {place ? <span className="font-sans text-xs font-normal sm:hidden">{place}</span> : null}
        </a>
        <span className="hidden min-w-0 flex-1 truncate ps-2 text-sm text-muted-foreground sm:block">
          {headerCenter}
        </span>
        <span className="flex-1 sm:hidden" />
        <ViewLinks venue={venue} view={view} className={label} linkClassName={link} />
        <LanguageLinks venue={venue} view={view} className={label} linkClassName={link} />
      </header>
      {children}
    </ShellFrame>
  );
}
