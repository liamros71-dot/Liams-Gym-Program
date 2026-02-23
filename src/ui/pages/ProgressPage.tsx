import React from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import { SessionTemplate, WorkoutLog } from "../../core/types";
import { fmtShortDate, round1 } from "../../core/utils";

type Props = {
  workouts: WorkoutLog[];
  templates: SessionTemplate[];
};

type Metric = "bestWeight" | "bestReps" | "bestE1RM" | "tonnage" | "bestVbt";

export default function ProgressPage({ workouts }: Props) {
  const exerciseNames = React.useMemo(() => {
    const set = new Set<string>();
    for (const w of workouts) for (const ex of w.exercises) set.add(ex.name);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [workouts]);

  const [selected, setSelected] = React.useState<string[]>([]);
  const [metric, setMetric] = React.useState<Metric>("bestWeight");

  React.useEffect(() => {
    if (selected.length === 0 && exerciseNames.length) setSelected([exerciseNames[0]]);
  }, [exerciseNames]); // eslint-disable-line

  const series = React.useMemo(() => buildSeries(workouts, selected, metric), [workouts, selected, metric]);

  return (
    <div className="space-y-5">
      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <h2 className="text-base font-semibold">Progress graphs</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Toggle exercises and track trends over time. Everything is offline and private.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2 rounded-xl border border-neutral-200 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">Chart</div>
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value as Metric)}
                className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
              >
                <option value="bestWeight">Best weight (kg)</option>
                <option value="bestReps">Best reps</option>
                <option value="bestE1RM">Estimated 1RM (Epley)</option>
                <option value="tonnage">Total tonnage (kg)</option>
                <option value="bestVbt">Best VBT (m/s)</option>
              </select>
            </div>

            <div className="mt-3 h-[340px] w-full">
              {series.length === 0 ? (
                <div className="grid h-full place-items-center rounded-xl border border-dashed border-neutral-300 text-sm text-neutral-600">
                  Log a few workouts first, then your chart will appear here.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    {selected.map((name) => (
                      <Line
                        key={name}
                        type="monotone"
                        dataKey={name}
                        dot={false}
                        strokeWidth={2}
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="mt-3 text-xs text-neutral-500">
              Metric notes: E1RM = weight × (1 + reps/30). Tonnage = Σ(weight×reps) where logged.
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 p-3">
            <div className="text-sm font-semibold">Exercises</div>
            <div className="mt-2 max-h-[360px] space-y-1 overflow-auto pr-1">
              {exerciseNames.length === 0 ? (
                <div className="text-sm text-neutral-600">No exercises logged yet.</div>
              ) : (
                exerciseNames.map((name) => {
                  const checked = selected.includes(name);
                  return (
                    <label key={name} className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 hover:bg-neutral-50">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => setSelected(prev => checked ? prev.filter(x => x !== name) : [...prev, name])}
                      />
                      <span className="text-sm">{name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function buildSeries(workouts: WorkoutLog[], selected: string[], metric: Metric) {
  // For each workout date, compute metric per selected exercise name.
  // If multiple workouts on same day, later one wins.
  const byDate: Record<string, any> = {};

  const sorted = [...workouts].sort((a, b) => a.startedAt - b.startedAt);
  for (const w of sorted) {
    const date = fmtShortDate(w.startedAt);
    if (!byDate[date]) byDate[date] = { date };

    for (const name of selected) {
      const ex = w.exercises.find(e => e.name === name);
      if (!ex) continue;

      const sets = ex.sets || [];
      const weights = sets.map(s => s.weightKg ?? 0);
      const reps = sets.map(s => s.reps ?? 0);

      const bestWeight = Math.max(0, ...sets.map(s => s.weightKg ?? 0));
      const bestReps = Math.max(0, ...sets.map(s => s.reps ?? 0));
      const bestE1RM = Math.max(0, ...sets.map(s => {
        const wt = s.weightKg ?? 0;
        const rp = s.reps ?? 0;
        if (!wt || !rp) return 0;
        return wt * (1 + rp / 30);
      }));
      const tonnage = sets.reduce((acc, s) => {
        const wt = s.weightKg ?? 0;
        const rp = s.reps ?? 0;
        if (!wt || !rp) return acc;
        return acc + wt * rp;
      }, 0);

      const bestVbt = Math.max(0, ...sets.map(s => s.vbtMs ?? 0));

      const value =
        metric === "bestWeight" ? bestWeight :
        metric === "bestReps" ? bestReps :
        metric === "bestE1RM" ? bestE1RM :
        metric === "tonnage" ? tonnage :
        bestVbt;

      byDate[date][name] = round1(value);
    }
  }

  return Object.values(byDate);
}
