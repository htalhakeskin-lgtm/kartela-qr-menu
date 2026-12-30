"use client";

import { useEffect, useRef } from "react";

import { uiText } from "../../i18n/ui";
import type { CategoryBarProps } from "../contract";
import { useActiveSection } from "./active-section";
import { T } from "./text";

/**
 * A custom theme's category bar (K-66): anchor links with 44 px targets, the section in view
 * marked (aria-current) and kept visible. The theme places the bar and styles its links.
 */
export function SectionNav({
  sections,
  venue,
  className,
  linkClassName,
  marks,
}: CategoryBarProps & {
  className: string;
  linkClassName: string;
  /** Written before each name (an act's numeral); by position. */
  marks?: readonly string[];
}) {
  const active = useActiveSection(sections);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    // Above the first section nothing is marked: the bar goes back to its start.
    if (!active) {
      bar.current?.scrollTo({ left: 0 });
      return;
    }
    bar.current
      ?.querySelector(`[data-bolum="${active}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);
  if (sections.length === 0) return null;
  return (
    <nav
      ref={bar}
      aria-label={uiText(venue.locale).categories}
      className={`kt-scroll-x flex overflow-x-auto ${className}`}
    >
      {sections.map((section, index) => (
        <a
          key={section.id}
          href={`#bolum-${section.id}`}
          data-bolum={section.id}
          aria-current={active === section.id ? "true" : undefined}
          className={`flex min-h-11 min-w-11 shrink-0 items-center whitespace-nowrap ${linkClassName}`}
        >
          {marks?.[index] ? (
            <span aria-hidden="true" className="me-2">
              {marks[index]}
            </span>
          ) : null}
          <T text={section.name} page={venue.locale} />
        </a>
      ))}
    </nav>
  );
}
