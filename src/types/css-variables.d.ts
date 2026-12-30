import "react";

declare module "react" {
  /** CSS custom properties in `style`: a scene's step, a bar's share (src/themes/{tema}/home.css). */
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined;
  }
}
