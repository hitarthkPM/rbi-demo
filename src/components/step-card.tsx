import type { Phase } from "@/components/status-chip";
import { StatusChip } from "@/components/status-chip";

/** One agent of the walkthrough: its number, what it does, its overall state, what goes in, what comes out. */
export function StepCard({ number, title, description, agent, phase, action, input, children, last = false }: {
  number: number; title: string; description: string; agent?: string; phase?: Phase;
  action?: React.ReactNode; input?: React.ReactNode; children?: React.ReactNode; last?: boolean;
}) {
  const ring = phase === "done" ? "bg-done text-white" : phase === "failed" ? "bg-fail text-white"
    : phase === "waiting" ? "bg-wait text-white" : phase === "running" ? "bg-brand text-white"
    : "bg-card text-muted border border-line";
  return (
    <li className="relative flex gap-4 pb-6">
      {!last && <span className="absolute top-9 left-[15px] h-[calc(100%-2.25rem)] w-px bg-line" aria-hidden />}
      <span className={`z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${ring}`}>{number}</span>
      <section className="min-w-0 flex-1 rounded-lg border border-line bg-card">
        <header className="flex items-start gap-3 px-5 pt-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold">{title}</h2>
              {phase && <StatusChip phase={phase} />}
            </div>
            <p className="mt-0.5 text-sm text-muted">
              {description}{agent && <span className="text-faint"> · Meridian agent <code className="text-[13px]">{agent}</code></span>}
            </p>
          </div>
          {action}
        </header>
        <div className="space-y-4 px-5 pt-3 pb-5">
          {input && (
            <div>
              <p className="mb-1.5 text-xs font-semibold tracking-wide text-faint uppercase">Input</p>
              {input}
            </div>
          )}
          {children}
        </div>
      </section>
    </li>
  );
}

/** The label over what an agent handed back. */
export function OutputLabel({ children = "Output" }: { children?: React.ReactNode }) {
  return <p className="mb-1.5 text-xs font-semibold tracking-wide text-faint uppercase">{children}</p>;
}

/** The exact inputs a run is given, as name → value. */
export function Inputs({ values }: { values: Record<string, unknown> }) {
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 rounded-md bg-page px-3 py-2 text-sm">
      {Object.entries(values).map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="font-mono text-[13px] text-muted">{name}</dt>
          <dd className="min-w-0 truncate">{String(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RunButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
            className="shrink-0 rounded-md bg-brand px-3.5 py-1.5 text-sm font-medium text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-faint">
      {label}
    </button>
  );
}
