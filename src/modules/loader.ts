import type { CurriculumModuleData, ModuleCode } from "./types";

const cache = new Map<ModuleCode, CurriculumModuleData>();

export async function loadCurriculumModule(
  code: ModuleCode,
): Promise<CurriculumModuleData | null> {
  const cached = cache.get(code);
  if (cached) return cached;

  let loaded: { default: unknown } | null = null;
  switch (code) {
    case "A":
      loaded = await import("./data/module-a.json", { with: { type: "json" } });
      break;
    case "B":
      loaded = await import("./data/module-b.json", { with: { type: "json" } });
      break;
    case "C":
      loaded = await import("./data/module-c.json", { with: { type: "json" } });
      break;
    case "D":
      loaded = await import("./data/module-d.json", { with: { type: "json" } });
      break;
    case "E":
      loaded = await import("./data/module-e.json", { with: { type: "json" } });
      break;
    default:
      return null;
  }

  const data = loaded.default as CurriculumModuleData;
  cache.set(code, data);
  return data;
}
