"use client";

import { createContext, type ReactNode, useContext } from "react";

import { pageHref } from "./shell";

/**
 * The site navigation of a business home page (K-68). A theme's shell stays the header; on the
 * home page its view links give way to the site's own: a page ("menu", "kesfet", "bilgi") or a
 * section of the page ("#rezervasyon"). Wide screens show them in a row, phones behind one button
 * (popover: opens without JavaScript).
 */
export type HomeLink = { to: string; label: string };

const HomeNavContext = createContext<{ links: HomeLink[]; label: string }>({
  links: [],
  label: "",
});

export function HomeNav({
  links,
  label,
  children,
}: {
  links: HomeLink[];
  label: string;
  children: ReactNode;
}) {
  return <HomeNavContext value={{ links, label }}>{children}</HomeNavContext>;
}

export function HomeLinks({
  home,
  className,
  linkClassName,
}: {
  home: string;
  className?: string | undefined;
  linkClassName: string;
}) {
  const { links, label } = useContext(HomeNavContext);
  const hrefOf = (to: string) => (to.startsWith("#") ? to : pageHref(home, to));
  return (
    <>
      <nav aria-label={label} className={`${className ?? "flex"} max-lg:hidden`}>
        {links.map(({ to, label: text }) => (
          <a
            key={to}
            href={hrefOf(to)}
            className={`flex min-h-11 items-center justify-center whitespace-nowrap ${linkClassName}`}
          >
            {text}
          </a>
        ))}
      </nav>
      <button
        type="button"
        popoverTarget="kt-site-menu"
        aria-label={label}
        className="flex size-11 shrink-0 items-center justify-center lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" aria-hidden="true">
          <path d="M4 8h16M4 16h16" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </button>
      <div id="kt-site-menu" popover="auto" className="kt-site-menu lg:hidden">
        <nav aria-label={label}>
          {links.map(({ to, label: text }) => (
            <a
              key={to}
              href={hrefOf(to)}
              onClick={(event) => {
                event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
              }}
              className="font-display flex min-h-13 items-center border-b border-border px-5 text-2xl"
            >
              {text}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
