import { AppData } from "./types";

const KEY = "liams-gym-program:data:v1";

export const DEFAULT_DATA: AppData = {
  version: 1,
  templates: [],
  workouts: [],
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed || typeof parsed !== "object") return DEFAULT_DATA;
    if (!("version" in parsed)) return DEFAULT_DATA;
    return {
      version: 1,
      templates: Array.isArray(parsed.templates) ? parsed.templates : [],
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
    };
  } catch {
    return DEFAULT_DATA;
  }
}

export function saveData(data: AppData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
