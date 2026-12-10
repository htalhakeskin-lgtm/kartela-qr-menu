import "@/themes/sade/sade.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { getVenue, isRtl, themeLocaleParams } from "@/platform/tenant/registry";
import { PrePaint } from "@/platform/theme/pre-paint";
import { sadeFontClassName } from "@/themes/sade/fonts";
import { sadeLook, sadeLookName } from "@/themes/sade/looks";

/**
 * Root layout of the Sade theme tree (ADR-0003), shared by every venue on the ready-made theme.
 * Registry-driven static params, dir="rtl" for Arabic, Sade's type and the pre-paint script; D-11
 * adds the venue metadata; D-39 the venue's look (data-gorunum + its faces, K-62). A font loaded
 * here reaches only Sade venues (ADR-0003, K-35).
 */
export function generateStaticParams() {
  return themeLocaleParams("sade");
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** The browser bar takes the look's paper colour (tezgah: cream). */
export async function generateViewport({
  params,
}: {
  params: Promise<{ mekan: string }>;
}): Promise<Viewport> {
  const { mekan } = await params;
  return { themeColor: sadeLook(getVenue(mekan)?.look).colors?.light.background ?? "#ffffff" };
}

export default async function SadeRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ mekan: string; dil: string }>;
}) {
  const { mekan, dil } = await params;
  const look = getVenue(mekan)?.look;
  return (
    <html
      lang={dil}
      dir={isRtl(dil) ? "rtl" : "ltr"}
      data-gorunum={sadeLookName(look)}
      className={sadeFontClassName(sadeLook(look).type)}
    >
      <head>
        <PrePaint />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
