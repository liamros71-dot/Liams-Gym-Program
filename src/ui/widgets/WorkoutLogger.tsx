import React from "react";
import { Plus, CheckCircle2, Trash2, Copy, TimerReset } from "lucide-react";
import { WorkoutLog } from "../../core/types";
import { uid, fmtDateTime, safeNum } from "../../core/utils";

export default function WorkoutLogger({
  value,
  onChange,
  onSave,
}: {
  value: WorkoutLog;
  onChange: (v: WorkoutLog) => void;
  onSave: (v: WorkoutLog) => void;
}) {
  const completed = !!value.completedAt;

  function setField(exId: string, setId: string, patch: any) {
    const exercises = value.exercises.map(ex => {
      if (ex.id !== exId) return ex;
      const sets = ex.sets.map(s => (s.id === setId ? { ...s, ...patch } : s));
      return { ...ex, sets };
    });
    onChange({ ...value, exercises });
  }

  function addSet(exId: string) {
    const exercises = value.exercises.map(ex => {
      if (ex.id !== exId) return ex;
      const next = {
        id: uid(),
        weightKg: null,
        reps: null,
        rpe: null,
        vbtMs: ex.allowVbt ? null : undefined,
      };
      return { ...ex, sets: [...ex.sets, next] };
    });
    onChange({ ...value, exercises });
  }

  function duplicateLastSet(exId: string) {
    const exercises = value.exercises.map(ex => {
      if (ex.id !== exId) return ex;
      const last = ex.sets[ex.sets.length - 1];
      if (!last) return ex;
      const copy = { ...last, id: uid() };
      return { ...ex, sets: [...ex.sets, copy] };
    });
    onChange({ ...value, exercises });
  }

  function removeSet(exId: string, setId: string) {
    const exercises = value.exercises.map(ex => {
      if (ex.id !== exId) return ex;
      return { ...ex, sets: ex.sets.filter(s => s.id !== setId) };
    });
    onChange({ ...value, exercises });
  }

  function toggleComplete() {
    onChange({ ...value, completedAt: completed ? null : Date.now() });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm text-neutral-500">Started</div>
          <div className="font-semibold">{fmtDateTime(value.startedAt)}</div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={toggleComplete}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold shadow-soft hover:bg-neutral-50"
          >
            <CheckCircle2 size={18} />
            {completed ? "Mark in progress" : "Mark complete"}
          </button>

          <button
            onClick={() => onSave(value)}
            className="rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-95"
          >
            Save
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 p-3">
        <label className="text-sm font-semibold">Session name</label>
        <input
          value={value.sessionName}
          onChange={(e) => onChange({ ...value, sessionName: e.target.value })}
          className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
        />
        <label className="mt-3 block text-sm font-semibold">Notes (optional)</label>
        <textarea
          value={value.notes || ""}
          onChange={(e) => onChange({ ...value, notes: e.target.value })}
          className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
          rows={3}
          placeholder="Anything you want to remember (sleep, soreness, cues, etc.)"
        />
      </div>

      <div className="space-y-3">
        {value.exercises.map(ex => (
          <div key={ex.id} className="rounded-xl border border-neutral-200 p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold">{ex.name}</div>
                <div className="text-xs text-neutral-500">
                  {ex.allowVbt ? "VBT enabled (optional per set)" : "VBT off"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => duplicateLastSet(ex.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-sm font-semibold hover:bg-neutral-50"
                  title="Duplicate last set"
                >
                  <Copy size={16} /> Copy
                </button>
                <button
                  onClick={() => addSet(ex.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-3 py-2 text-sm font-semibold text-white hover:opacity-95"
                >
                  <Plus size={16} /> Set
                </button>
              </div>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="min-w-[720px] w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-left text-xs font-semibold text-neutral-600">
                    <th className="w-14 pl-2">Set</th>
                    <th className="w-40">Weight (kg)</th>
                    <th className="w-32">Reps</th>
                    <th className="w-32">RPE</th>
                    {ex.allowVbt ? <th className="w-40">VBT (m/s)</th> : null}
                    <th className="w-16"></th>
                  </tr>
                </thead>
                <tbody>
                  {ex.sets.map((s, idx) => (
                    <tr key={s.id} className="rounded-xl bg-neutral-50">
                      <td className="pl-2 text-sm font-semibold">{idx + 1}</td>
                      <td>
                        <NumInput
                          value={s.weightKg}
                          onChange={(v) => setField(ex.id, s.id, { weightKg: v })}
                          placeholder="e.g., 100"
                        />
                      </td>
                      <td>
                        <NumInput
                          value={s.reps}
                          onChange={(v) => setField(ex.id, s.id, { reps: v })}
                          placeholder="e.g., 5"
                        />
                      </td>
                      <td>
                        <NumInput
                          value={s.rpe}
                          onChange={(v) => setField(ex.id, s.id, { rpe: v })}
                          placeholder="e.g., 8"
                        />
                      </td>
                      {ex.allowVbt ? (
                        <td>
                          <NumInput
                            value={s.vbtMs ?? null}
                            onChange={(v) => setField(ex.id, s.id, { vbtMs: v })}
                            placeholder="e.g., 0.62"
                            step="0.01"
                          />
                        </td>
                      ) : null}
                      <td className="pr-2 text-right">
                        <button
                          onClick={() => removeSet(ex.id, s.id)}
                          className="grid h-9 w-9 place-items-center rounded-xl hover:bg-white"
                          title="Remove set"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-neutral-500">
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1">
                Best weight: {bestWeight(ex.sets)} kg
              </span>
              <span className="rounded-full border border-neutral-200 bg-white px-3 py-1">
                Tonnage: {tonnage(ex.sets)} kg
              </span>
              {ex.allowVbt ? (
                <span className="rounded-full border border-neutral-200 bg-white px-3 py-1">
                  Best VBT: {bestVbt(ex.sets)} m/s
                </span>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NumInput({
  value,
  onChange,
  placeholder,
  step,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  step?: string;
}) {
  return (
    <input
      inputMode="decimal"
      type="number"
      step={step || "1"}
      value={value ?? ""}
      onChange={(e) => onChange(safeNum(e.target.value))}
      placeholder={placeholder}
      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
    />
  );
}

function bestWeight(sets: any[]) {
  const v = Math.max(0, ...sets.map(s => s.weightKg ?? 0));
  return Number.isFinite(v) ? v : 0;
}
function tonnage(sets: any[]) {
  const v = sets.reduce((acc, s) => {
    const w = s.weightKg ?? 0;
    const r = s.reps ?? 0;
    if (!w || !r) return acc;
    return acc + w * r;
  }, 0);
  return Math.round(v);
}
function bestVbt(sets: any[]) {
  const v = Math.max(0, ...sets.map(s => s.vbtMs ?? 0));
  return Number.isFinite(v) ? v : 0;
}
