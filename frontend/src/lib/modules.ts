import type { ModuleKey } from "./types";

/** Codes des modules, repris de la numérotation des supports de cours. */
export const MODULE_CODES: Record<ModuleKey, string> = { api: "M3", bdd: "M4" };

export const MODULE_TITLES: Record<ModuleKey, string> = {
  api: "API (+ Git)",
  bdd: "Backend et base de données (SQL)",
};
