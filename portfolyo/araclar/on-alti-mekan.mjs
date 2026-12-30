#!/usr/bin/env node
/**
 * The sixteen venues side by side (K-66), from the showcase shots:
 *   node portfolyo/araclar/on-alti-mekan.mjs   → portfolyo/mockup/04-on-alti-mekan.png
 * Also the check that no two venues share a layout: look at it before closing a theme slice.
 */
import sharp from "sharp";

const NAMES =
  "rakim-gunduz merdane sezlong kivilcim duble yosun sahanda perde livar revak kepce-tezgah makam peksimet imbik hasat kokten".split(
    " ",
  );
const [columns, width, height, gap] = [8, 280, 606, 32];
const tiles = await Promise.all(
  NAMES.map(async (name, index) => ({
    input: await sharp(`public/vitrin/${name}/640.webp`)
      .resize(width, height, { fit: "cover", position: "top" })
      .toBuffer(),
    left: gap + (index % columns) * (width + gap),
    top: gap + Math.floor(index / columns) * (height + gap),
  })),
);
await sharp({
  create: {
    width: gap + columns * (width + gap),
    height: gap + (NAMES.length / columns) * (height + gap),
    channels: 3,
    background: "#f7f7f5",
  },
})
  .composite(tiles)
  .png({ palette: true })
  .toFile("portfolyo/mockup/04-on-alti-mekan.png");
