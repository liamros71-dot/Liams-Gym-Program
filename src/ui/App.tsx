import React from "react";
import { Dumbbell, LineChart, Settings } from "lucide-react";
import { loadData, saveData, downloadJson, DEFAULT_DATA } from "../core/storage";
import { AppData, SessionTemplate, WorkoutLog } from "../core/types";
import { uid } from "../core/utils";
import SessionsPage from "./pages/SessionsPage";
import ProgressPage from "./pages/ProgressPage";
import SettingsPage from "./pages/SettingsPage";
import { cn } from "./cn";

type Tab = "sessions" | "progress" | "settings";

export default function App() {
  const [tab, setTab] = React.useState<Tab>("sessions");
  const [data, setData] = React.useState<AppData>(() => loadData());

  React.useEffect(() => { saveData(data); }, [data]);

  function upsertTemplate(t: SessionTemplate) {
    setData(prev => {
      const idx = prev.templates.findIndex(x => x.id === t.id);
      const templates = [...prev.templates];
      if (idx >= 0) templates[idx] = t;
      else templates.unshift(t);
      return { ...prev, templates };
    });
  }

  function deleteTemplate(id: string) {
    setData(prev => ({ ...prev, templates: prev.templates.filter(t => t.id !== id) }));
  }

  function addWorkout(w: WorkoutLog) {
    setData(prev => ({ ...prev, workouts: [w, ...prev.workouts] }));
  }

  function updateWorkout(w: WorkoutLog) {
    setData(prev => {
      const idx = prev.workouts.findIndex(x => x.id === w.id);
      if (idx < 0) return prev;
      const workouts = [...prev.workouts];
      workouts[idx] = w;
      return { ...prev, workouts };
    });
  }

  function deleteWorkout(id: string) {
    setData(prev => ({ ...prev, workouts: prev.workouts.filter(w => w.id !== id) }));
  }

  return (
    <div className="min-h-screen">
      <Header onExport={() => downloadJson(data, `liams-gym-program-backup-${new Date().toISOString().slice(0,10)}.json`)} />

      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-4">
        {tab === "sessions" && (
          <SessionsPage
            templates={data.templates}
            workouts={data.workouts}
            onUpsertTemplate={upsertTemplate}
            onDeleteTemplate={deleteTemplate}
            onAddWorkout={addWorkout}
            onUpdateWorkout={updateWorkout}
            onDeleteWorkout={deleteWorkout}
          />
        )}

        {tab === "progress" && (
          <ProgressPage workouts={data.workouts} templates={data.templates} />
        )}

        {tab === "settings" && (
          <SettingsPage
            onImport={(imported) => setData(imported)}
            onReset={() => setData(DEFAULT_DATA)}
            currentData={data}
          />
        )}
      </main>

      <BottomNav tab={tab} setTab={setTab} />
    </div>
  );
}

function Header({ onExport }: { onExport: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-950 text-white shadow-soft">
            <span className="text-sm font-semibold">LG</span>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-neutral-950">Liam's Gym Program</div>
            <div className="text-xs text-neutral-500">Fast logs • clean progress</div>
          </div>
        </div>
        <button
          onClick={onExport}
          className="rounded-xl border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-900 shadow-soft hover:bg-neutral-50 active:scale-[0.99]"
        >
          Export
        </button>
      </div>
    </header>
  );
}

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const Item = ({ id, label, Icon }: { id: Tab; label: string; Icon: any }) => (
    <button
      onClick={() => setTab(id)}
      className={cn(
        "flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium",
        tab === id ? "text-neutral-950" : "text-neutral-500"
      )}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl">
        <Item id="sessions" label="Sessions" Icon={Dumbbell} />
        <Item id="progress" label="Progress" Icon={LineChart} />
        <Item id="settings" label="Settings" Icon={Settings} />
      </div>
    </nav>
  );
}
