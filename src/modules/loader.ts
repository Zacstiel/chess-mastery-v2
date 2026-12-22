import type { CurriculumModuleData, ModuleCode } from "./types";

const cache = new Map<ModuleCode, CurriculumModuleData>();

export async function loadCurriculumModule(
  code: ModuleCode,
): Promise<CurriculumModuleData | null> {
  const cached = cache.get(code);
  if (cached) return cached;
  return null;
}
