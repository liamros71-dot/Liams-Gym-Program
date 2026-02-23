import React from "react";
import { Plus, Play, Trash2, Pencil, CalendarClock, X, Save } from "lucide-react";
import { SessionTemplate, WorkoutLog } from "../../core/types";
import { uid, fmtDateTime } from "../../core/utils";
import SessionEditor from "../widgets/SessionEditor";
import WorkoutLogger from "../widgets/WorkoutLogger";
import { cn } from "../cn";

type Props = {
  templates: SessionTemplate[];
  workouts: WorkoutLog[];
  onUpsertTemplate: (t: SessionTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onAddWorkout: (w: WorkoutLog) => void;
  onUpdateWorkout: (w: WorkoutLog) => void;
  onDeleteWorkout: (id: string) => void;
};

export default function SessionsPage(props: Props) {
  const { templates, workouts } = props;
  const [editing, setEditing] = React.useState<SessionTemplate | null>(null);
  const [logging, setLogging] = React.useState<WorkoutLog | null>(null);

  function newTemplate() {
    const now = Date.now();
    setEditing({
      id: uid(),
      name: "New Session",
      exercises: [
        { id: uid(), name: "Exercise 1", allowVbt: false, defaultSets: 3 },
      ],
      createdAt: now,
      updatedAt: now,
    });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Session templates</h2>
          <button
            onClick={newTemplate}
            className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-3 py-2 text-sm font-semibold text-white shadow-soft hover:opacity-95"
          >
            <Plus size={18} /> New
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {templates.length === 0 ? (
            <EmptyState />
          ) : (
            templates.map(t => (
              <div key={t.id} className="rounded-xl border border-neutral-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="mt-1 text-xs text-neutral-500">{t.exercises.length} exercises</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton title="Edit" onClick={() => setEditing(t)}><Pencil size={16} /></IconButton>
                    <IconButton
                      title="Delete"
                      onClick={() => {
                        if (confirm(`Delete template "${t.name}"?`)) props.onDeleteTemplate(t.id);
                      }}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>

                <button
                  onClick={() => setLogging(makeWorkoutFromTemplate(t))}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-sm font-semibold text-neutral-950 hover:bg-neutral-100"
                >
                  <Play size={18} /> Start workout
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl2 border border-neutral-200 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent workouts</h2>
        </div>
        <div className="mt-4 space-y-3">
          {workouts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-600">
              No workouts yet. Start one from a template above.
            </div>
          ) : (
            workouts.slice(0, 10).map(w => (
              <div key={w.id} className="rounded-xl border border-neutral-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{w.sessionName}</div>
                    <div className="mt-1 inline-flex items-center gap-2 text-xs text-neutral-500">
                      <CalendarClock size={14} />
                      {fmtDateTime(w.startedAt)}
                      {w.completedAt ? "" : " • In progress"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton title="Open" onClick={() => setLogging(w)}><Pencil size={16} /></IconButton>
                    <IconButton
                      title="Delete"
                      onClick={() => {
                        if (confirm(`Delete workout "${w.sessionName}"?`)) props.onDeleteWorkout(w.id);
                      }}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </div>
                </div>

                <div className="mt-2 text-xs text-neutral-500">
                  {w.exercises.length} exercises • {w.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)} sets
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {editing && (
        <Modal title="Edit session template" onClose={() => setEditing(null)}>
          <SessionEditor
            value={editing}
            onChange={setEditing}
            onSave={(t) => {
              props.onUpsertTemplate({ ...t, updatedAt: Date.now() });
              setEditing(null);
            }}
          />
        </Modal>
      )}

      {logging && (
        <Modal title="Workout log" onClose={() => setLogging(null)} wide>
          <WorkoutLogger
            value={logging}
            onChange={setLogging}
            onSave={(w) => {
              const exists = workouts.some(x => x.id === w.id);
              if (exists) props.onUpdateWorkout(w);
              else props.onAddWorkout(w);
              setLogging(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-sm text-neutral-600 sm:col-span-2">
      <div className="font-semibold text-neutral-900">No templates yet</div>
      <div className="mt-1">Create a template like “Lower A” → then start logging workouts in 2 clicks.</div>
    </div>
  );
}

function IconButton({ children, title, onClick }: any) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-xl hover:bg-neutral-50 active:scale-[0.98]"
    >
      {children}
    </button>
  );
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4">
      <div className={cn("w-full rounded-xl2 bg-white shadow-soft", wide ? "max-w-5xl" : "max-w-2xl")}>
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
          <div className="font-semibold">{title}</div>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl hover:bg-neutral-50">
            <X size={18} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

function makeWorkoutFromTemplate(t: SessionTemplate): WorkoutLog {
  return {
    id: uid(),
    templateSessionId: t.id,
    sessionName: t.name,
    startedAt: Date.now(),
    completedAt: null,
    exercises: t.exercises.map(ex => ({
      id: uid(),
      templateExerciseId: ex.id,
      name: ex.name,
      allowVbt: ex.allowVbt,
      sets: Array.from({ length: ex.defaultSets }, () => ({
        id: uid(),
        weightKg: null,
        reps: null,
        rpe: null,
        vbtMs: ex.allowVbt ? null : undefined,
      })),
    })),
  };
}
