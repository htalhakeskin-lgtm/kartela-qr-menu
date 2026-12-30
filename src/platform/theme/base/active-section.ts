"use client";

import { useEffect, useState } from "react";

import type { SectionView } from "../../menu/view";

/**
 * The section in view (SCR-001), for the category bar of any theme: the mark follows the scroll
 * position. Sections are the elements with id="bolum-{id}" the section header slot writes.
 */
export function useActiveSection(sections: Pick<SectionView, "id">[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(`bolum-${section.id}`))
      .filter((element): element is HTMLElement => element !== null);
    // The marked section is the last one whose top has passed 40 % of the screen; above the
    // first section (the page's opening, the daily menu) none is marked. Worked out from the
    // scroll position on every frame that scrolls, so scrolling back up clears a stale mark — an
    // intersection observer only reports sections entering its band, never "none any more".
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      // At the foot of the page a short last section never reaches the line: the last one on
      // screen is marked instead.
      const atEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const limit = atEnd ? window.innerHeight : line;
      for (const target of targets) {
        if (target.getBoundingClientRect().top <= limit) current = target.id.replace("bolum-", "");
      }
      setActive(current);
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [sections]);

  return active;
}
