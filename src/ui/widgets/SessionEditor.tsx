import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { SessionTemplate } from "../../core/types";
import { uid } from "../../core/utils";

export default function SessionEditor({
  value,
  onChange,
  onSave,
}: {
  value: SessionTemplate;
  onChange: (v: SessionTemplate) => void;
  onSave: (v: SessionTemplate) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-semibold">Session name</label>
        <input
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
          placeholder="e.g., Lower A"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">Exercises</div>
          <button
            onClick={() =>
              onChange({
                ...value,
                exercises: [...value.exercises, { id: uid(), name: `Exercise ${value.exercises.length + 1}`, allowVbt: false, defaultSets: 3 }],
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-3 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-95"
          >
            <Plus size={18} /> Add exercise
          </button>
        </div>

        <div className="space-y-2">
          {value.exercises.map((ex, idx) => (
            <div key={ex.id} className="rounded-xl border border-neutral-200 p-3">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-6">
                  <label className="text-xs font-semibold text-neutral-600">Exercise name</label>
                  <input
                    value={ex.name}
                    onChange={(e) => {
                      const exercises = [...value.exercises];
                      exercises[idx] = { ...ex, name: e.target.value };
                      onChange({ ...value, exercises });
                    }}
                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    placeholder="e.g., Squat"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-neutral-600">Default sets</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={ex.defaultSets}
                    onChange={(e) => {
                      const exercises = [...value.exercises];
                      exercises[idx] = { ...ex, defaultSets: Math.max(1, Number(e.target.value || 1)) };
                      onChange({ ...value, exercises });
                    }}
                    className="mt-1 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="md:col-span-3 flex items-end">
                  <label className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      checked={ex.allowVbt}
                      onChange={(e) => {
                        const exercises = [...value.exercises];
                        exercises[idx] = { ...ex, allowVbt: e.target.checked };
                        onChange({ ...value, exercises });
                      }}
                    />
                    VBT (m/s) optional
                  </label>
                </div>

                <div className="md:col-span-1 flex items-end justify-end">
                  <button
                    onClick={() => {
                      const exercises = value.exercises.filter((x) => x.id !== ex.id);
                      onChange({ ...value, exercises });
                    }}
                    className="grid h-10 w-10 place-items-center rounded-xl hover:bg-neutral-50"
                    title="Remove exercise"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={() => onSave(value)}
          className="rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-95"
        >
          Save template
        </button>
      </div>
    </div>
  );
}
