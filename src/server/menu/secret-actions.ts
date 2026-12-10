"use server";

import type { Result } from "@/lib/result";

import { unlockSecretMenu } from "./secret";

/** The gate's server action (SCR-006): the theme's form calls it with the typed password. */
export async function unlockSecretMenuAction(input: {
  mekan: string;
  bolum: string;
  sifre: string;
}): Promise<Result<null>> {
  return unlockSecretMenu(input);
}
