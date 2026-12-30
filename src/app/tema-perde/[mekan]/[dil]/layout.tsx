import "@/themes/perde/perde.css";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { isRtl, themeLocaleParams } from "@/platform/tenant/registry";
import { PrePaint } from "@/platform/theme/pre-paint";
import { perdeFontClassName } from "@/themes/perde/fonts";
import meta from "@/themes/perde/meta";

/** Root layout of the Perde theme tree (ADR-0003, K-66): only this tree loads its type and CSS. */
export function generateStaticParams() {
  return themeLocaleParams("perde");
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: meta.tokens.color.background };

export default async function PerdeRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ mekan: string; dil: string }>;
}) {
  const { dil } = await params;
  return (
    <html
      lang={dil}
      suppressHydrationWarning
      dir={isRtl(dil) ? "rtl" : "ltr"}
      className={perdeFontClassName}
    >
      <head>
        <PrePaint />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
