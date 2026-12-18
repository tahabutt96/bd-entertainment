import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthProvider";
import { Icon } from "../components/Icon";
import { Empty, ErrorNote, Modal, PageHeader, toast } from "../components/ui";
import { api } from "../data/api";
import { sortIdeas } from "../lib/ideas";
import type { IdeaDoc } from "../types";
import { BusyButton, useBusy } from "../components/busy";
import { useLive } from "../data/useLive";

export function Ideas() {
  const { user, isAdmin } = useAuth();
  const { data, setData, loading, reload } = useLive(() => api.listIdeas(), [], [{ kind: "ideas" }]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [popped, setPopped] = useState<string | null>(null);
  const ideas = sortIdeas(data ?? []);

  const { busy, run } = useBusy();

  async function vote(i: IdeaDoc) {
    if (!user || busy) return;
    const on = !i.voters.includes(user.uid);
    await run(`vote:${i.id}`, async () => {
    setPopped(on ? i.id : null);
    setData((data ?? []).map((x) => (x.id === i.id ? { ...x, voters: on ? [...x.voters, user.uid] : x.voters.filter((v) => v !== user.uid) } : x)));
    try {
      await api.setVote(i.id, user.uid, on);
    } catch {
      toast.err("Couldn't save your vote");
      void reload();
    }
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3) return setErr("Give your idea a short title.");
    if (!user) return;
    await run("post", async () => {
    try {
      await api.addIdea({ title: title.trim(), description: desc.trim(), createdBy: user.uid, createdByName: user.name });
      setOpen(false);
      setTitle("");
      setDesc("");
      setErr(null);
      toast.ok("Idea posted. Get people voting!");
      void reload();
    } catch {
      setErr("Couldn't post. Try again.");
    }
    });
  }

  return (
    <div>
      <PageHeader eyebrow="You decide" title="Event ideas">
        <button className="btn-primary" onClick={() => setOpen(true)}><Icon name="plus" className="h-4 w-4" />Suggest an idea</button>
      </PageHeader>
      <p className="-mt-3 mb-6 muted animate-fade-up">Upvote what you'd love to do next. The most popular ideas become real events.</p>

      {loading ? <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-24" />)}</div> : ideas.length === 0 ? (
        <Empty icon="bulb" title="No ideas yet">Be the first to suggest something fun.</Empty>
      ) : (
        <ul className="space-y-3 stagger">
          {ideas.map((i, rank) => {
            const mine = !!user && i.voters.includes(user.uid);
            return (
              <li key={i.id} className="card flex items-start gap-4 p-4 transition-all duration-500">
                <button onClick={() => vote(i)} aria-pressed={mine} aria-label={mine ? "Remove vote" : "Upvote"} className={`flex w-14 shrink-0 flex-col items-center rounded-xl border py-2 transition active:scale-90 ${mine ? "border-brand bg-brand text-white shadow-lg shadow-brand/30" : "border-black/10 hover:border-brand hover:text-brand dark:border-white/10"}`}>
                  <Icon name="up" className={`h-5 w-5 ${popped === i.id ? "animate-pop" : ""}`} />
                  <span className="font-display text-lg font-bold leading-none">{i.voters.length}</span>
                </button>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold">{rank === 0 && i.voters.length > 0 && <span className="mr-1">🔥</span>}{i.title}</h3>
                  {i.description && <p className="mt-0.5 text-sm muted">{i.description}</p>}
                  <p className="mt-2 text-xs muted">Suggested by {i.createdByName}</p>
                </div>
                {(isAdmin || i.createdBy === user?.uid) && (
                  <button className="icon-btn h-8 w-8 text-zinc-400 hover:text-red-500" aria-label="Delete idea" disabled={busy !== null} onClick={() => run(`del:${i.id}`, async () => { try { await api.deleteIdea(i.id); toast.ok("Idea removed"); await reload(); } catch { toast.err("Couldn't delete. Try again."); } })}>
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Suggest an idea">
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div><label className="label" htmlFor="it">Idea</label><input id="it" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Go-karting at Dolmen Mall" maxLength={80} /></div>
          <div><label className="label" htmlFor="id">Details (optional)</label><textarea id="id" className="input" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Why it'd be fun, rough cost, best day…" maxLength={400} /></div>
          {err && <ErrorNote>{err}</ErrorNote>}
          <BusyButton className="btn-primary w-full py-3" busy={busy === "post"}>{busy === "post" ? "Posting…" : "Post idea"}</BusyButton>
        </form>
      </Modal>
    </div>
  );
}
