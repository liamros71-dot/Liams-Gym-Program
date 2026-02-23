import React from "react";
import { downloadJson } from "../../core/storage";
import { AppData } from "../../core/types";

export default function SettingsPage({ onImport, onReset, currentData }: { onImport: (d: AppData) => void; onReset: () => void; currentData: AppData }) {
  const fileRef = React.useRef<HTMLInputElement | null>(null);

  function handleImport(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppData;
        if (!parsed || typeof parsed !== "object") throw new Error("Invalid");
        if (!Array.isArray(parsed.templates) || !Array.isArray(parsed.workouts)) throw new Error("Invalid structure");
        onImport({ version: 1, templates: parsed.templates, workouts: parsed.workouts });
        alert("Import complete ✅");
      } catch {
        alert("That file doesn't look like a valid Liam's Gym Program export.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <h2 className="text-base font-semibold">Backup</h2>
        <p className="mt-1 text-sm text-neutral-600">Export a JSON backup, or import it on another device.</p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => downloadJson(currentData, `liams-gym-program-backup-${new Date().toISOString().slice(0,10)}.json`)}
            className="rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-95"
          >
            Export backup
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-950 shadow-soft hover:bg-neutral-50"
          >
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImport(f);
              e.currentTarget.value = "";
            }}
          />
        </div>
      </section>

      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <h2 className="text-base font-semibold">Danger zone</h2>
        <p className="mt-1 text-sm text-neutral-600">This clears templates + workout history on this device.</p>

        <button
          onClick={() => {
            if (confirm("Reset all data on this device? (You can export first.)")) onReset();
          }}
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
        >
          Reset all data
        </button>
      </section>

      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <h2 className="text-base font-semibold">Tips</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700">
          <li>Keep exercise names consistent (e.g., "Bench Press" not "Bench") for cleaner graphs.</li>
          <li>Only toggle VBT on exercises you track (e.g., jump squat, bench, squat).</li>
          <li>Export weekly so you never lose logs.</li>
        </ul>
      </section>
    </div>
  );
}
