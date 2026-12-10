import "server-only";

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { del, put } from "@vercel/blob";

import { env } from "@/lib/env";

/**
 * Where uploads are stored (D-28, plan §13 Vercel Blob). On Vercel the Blob store, public and
 * cached; without a token (local development, CI) the project's `.data/media` folder, served by
 * /api/medya/… On Vercel without a token uploads are off: the disk there is not kept.
 */
export type MediaStore = {
  kind: "blob" | "local";
  put(pathname: string, body: Buffer): Promise<string>;
  remove(urls: readonly string[]): Promise<void>;
};

const LOCAL_ROOT = path.join(process.cwd(), ".data", "media");
export const LOCAL_PREFIX = "/api/medya/";

const blobStore = (token: string): MediaStore => ({
  kind: "blob",
  async put(pathname, body) {
    const stored = await put(pathname, body, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      allowOverwrite: false,
      cacheControlMaxAge: 31_536_000,
      token,
    });
    return stored.url;
  },
  async remove(urls) {
    if (urls.length > 0) await del([...urls], { token });
  },
});

const localStore: MediaStore = {
  kind: "local",
  async put(pathname, body) {
    const file = path.join(LOCAL_ROOT, ...pathname.split("/"));
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
    return `${LOCAL_PREFIX}${pathname}`;
  },
  async remove(urls) {
    for (const url of urls) {
      if (!url.startsWith(LOCAL_PREFIX)) continue;
      await rm(path.join(LOCAL_ROOT, ...url.slice(LOCAL_PREFIX.length).split("/")), {
        force: true,
      });
    }
  },
};

export function mediaStore(): MediaStore | null {
  if (env.BLOB_READ_WRITE_TOKEN) return blobStore(env.BLOB_READ_WRITE_TOKEN);
  return env.VERCEL ? null : localStore;
}

/** A file of the local store, for /api/medya/… (null on Vercel or when it is not there). */
export async function readLocalMedia(segments: readonly string[]): Promise<Buffer | null> {
  if (env.VERCEL) return null;
  try {
    return await readFile(path.join(LOCAL_ROOT, ...segments));
  } catch {
    return null;
  }
}
