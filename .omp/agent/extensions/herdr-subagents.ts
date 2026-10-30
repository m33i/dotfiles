// Shows omp's running subagents in herdr's sidebar, under their session.
// Pane tokens: subN = name, subNk = type, subNd = current tool, submore = "+N more".
import { spawn } from "node:child_process";
import path from "node:path";

const ROWS = 4;
const ROW_MAX = 80; // herdr's token limit
const TOKENS = [...Array(ROWS)].flatMap((_, i) => ["", "k", "d"].map(p => `sub${i + 1}${p}`)).concat("submore");

// Fields shown for a tool call, best first (`i` = omp's stated intent).
// Never a full command or url (secrets): a command shows only its program name.
const DETAIL_KEYS = ["i", "description", "file_path", "pattern", "path", "query"];

type Ctx = { agent?: { kind?: string; id?: string; name?: string } };
type Event = { toolName?: string; input?: Record<string, unknown> };
type Api = { on: (event: string, handler: (event: Event, ctx: Ctx) => unknown) => void };
type Sub = { name: string; type: string; started: number; doing: string };

const clip = (s: string) => {
    s = s.split(/\s+/).filter(Boolean).join(" ");
    return s.length <= ROW_MAX ? s : `${s.slice(0, ROW_MAX - 1)}…`;
};

function detail(input: Record<string, unknown> = {}): string {
    for (const key of DETAIL_KEYS) {
        const v = input[key];
        if (typeof v === "string" && v.trim()) return key.endsWith("path") ? path.basename(v.replace(/\/+$/, "")) : v;
    }
    const words = typeof input.command === "string" ? input.command.trim().split(/\s+/) : [];
    const program = words.find(w => !/^[A-Za-z_]\w*=/.test(w)) ?? "";
    return /^[\w./+-]+$/.test(program) ? path.basename(program) : "";
}

// omp runs subagents in-process and calls this factory once per session: share one list.
const g = globalThis as { __herdrSubagents?: { subs: Map<string, Sub>; queue: Promise<unknown>; seq: bigint } };
const state = (g.__herdrSubagents ??= { subs: new Map(), queue: Promise.resolve(), seq: 0n });

function tokens(): Record<string, string> {
    const subs = [...state.subs.values()].sort((a, b) => a.started - b.started);
    const visible = subs.slice(0, ROWS), hidden = subs.length - ROWS;
    const shown: Record<string, string> = {};
    visible.forEach((s, i) => {
        const n = i + 1, last = n === visible.length && hidden <= 0;
        shown[`sub${n}`] = clip(`${last ? "└─" : "├─"} ${s.name}`);
        if (s.name !== s.type) shown[`sub${n}k`] = clip(s.type);
        if (s.doing) shown[`sub${n}d`] = clip(s.doing);
    });
    if (hidden > 0) shown.submore = `└─ +${hidden} more`;
    return shown;
}

function report(): Promise<unknown> {
    const shown = tokens();

    // herdr ignores a seq lower than the last one; nanoseconds keep it growing across restarts
    const now = BigInt(Date.now()) * 1_000_000n;
    state.seq = now > state.seq ? now : state.seq + 1n;
    const args = ["pane", "report-metadata", process.env.HERDR_PANE_ID!, "--source", "herdr-subagents", "--seq", String(state.seq)];
    for (const t of TOKENS) args.push(...(t in shown ? ["--token", `${t}=${shown[t]}`] : ["--clear-token", t]));

    // In order, never blocking the agent; failures are ignored (it's only the sidebar).
    state.queue = state.queue.then(() => new Promise<void>(resolve => {
        const child = spawn(process.env.HERDR_BIN_PATH || "herdr", args, { stdio: "ignore" });
        const timer = setTimeout(() => child.kill("SIGKILL"), 3000);
        const done = () => { clearTimeout(timer); resolve(); };
        child.on("error", done);
        child.on("close", done);
    }));
    return state.queue;
}

export default function herdrSubagents(pi: Api) {
    if (process.env.HERDR_ENV !== "1" || !process.env.HERDR_PANE_ID) return;
    const isSub = (ctx: Ctx) => ctx?.agent?.kind === "sub";
    const clear = () => { state.subs.clear(); return report(); };
    const stop = (ctx: Ctx) => (state.subs.delete(String(ctx.agent?.id)) ? report() : undefined);

    // A new main session clears rows left by a crashed one.
    pi.on("session_start", (_e, ctx) => { if (!isSub(ctx)) clear(); });
    pi.on("session_switch", (_e, ctx) => { if (!isSub(ctx)) clear(); });
    pi.on("agent_start", (_e, ctx) => {
        if (!isSub(ctx)) return;
        const id = String(ctx.agent?.id), old = state.subs.get(id);

        // Nested ids are "Parent.Child": show the child's name.
        state.subs.set(id, { name: id.split(".").pop() || "agent", type: ctx.agent?.name || "agent", started: old?.started ?? Date.now(), doing: "" });
        report();
    });
    pi.on("agent_end", async (_e, ctx) => { if (isSub(ctx)) await stop(ctx); });

    // Covers subagents killed without agent_end.
    pi.on("session_shutdown", async (_e, ctx) => { await (isSub(ctx) ? stop(ctx) : clear()); });
    pi.on("tool_call", (event, ctx) => {
        const sub = isSub(ctx) ? state.subs.get(String(ctx.agent?.id)) : undefined;
        if (!sub) return undefined; // main session, or a subagent that already stopped
        const what = detail(event?.input);
        sub.doing = what ? `${event?.toolName ?? ""}: ${what}` : event?.toolName ?? "";
        report();
        return undefined;
    });
}
