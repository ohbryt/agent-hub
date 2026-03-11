import { useState, useMemo } from "react";
import { Search, Bot, Copy, Check, ExternalLink, Zap, Filter, X, ChevronDown } from "lucide-react";
import { AGENTS, CATEGORIES, type Agent } from "./agents";

export function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Agent | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = AGENTS;
    if (category !== "all") list = list.filter((a) => a.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.vibe.toLowerCase().includes(q) ||
          a.capabilities.some((c) => c.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [search, category]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = { all: AGENTS.length };
    for (const a of AGENTS) counts[a.category] = (counts[a.category] || 0) + 1;
    return counts;
  }, []);

  function handleCopy(agent: Agent) {
    const text = `# ${agent.emoji} ${agent.name}\n\n**Vibe**: ${agent.vibe}\n\n**Description**: ${agent.description}\n\n**Capabilities**: ${agent.capabilities.join(", ")}\n\n**Tools**: ${agent.tools.join(", ")}`;
    navigator.clipboard.writeText(text);
    setCopied(agent.id);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border-dim bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <a href="/" className="flex items-center gap-2 text-lg font-bold text-text-primary">
            <Bot className="h-6 w-6 text-brand" />
            Agent<span className="text-brand">Hub</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-text-muted">
              {AGENTS.length} agents
            </span>
            <a
              href="https://github.com/ohbryt/agent-hub"
              className="rounded-lg border border-border-dim px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border-dim bg-surface-raised/30 py-12 md:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-extrabold text-text-primary sm:text-4xl md:text-5xl">
            AI 에이전트
            <span className="bg-gradient-to-r from-brand to-accent bg-clip-text text-transparent"> 마켓플레이스</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-text-secondary">
            {AGENTS.length}개의 전문 AI 에이전트를 검색하고 바로 사용하세요.
            Claude Code, Cursor, Aider 등 모든 코딩 툴 지원.
          </p>

          {/* Search */}
          <div className="relative mx-auto mt-8 max-w-lg">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="에이전트 검색... (예: frontend, SEO, testing)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border-dim bg-surface-card py-3 pl-11 pr-4 text-sm text-text-primary placeholder-text-muted outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                category === cat.id
                  ? "bg-brand text-white"
                  : "bg-surface-card border border-border-dim text-text-secondary hover:text-text-primary hover:border-border-hover"
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
              <span className={`text-xs ${category === cat.id ? "text-white/70" : "text-text-muted"}`}>
                {catCounts[cat.id] || 0}
              </span>
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-text-muted">
            {filtered.length}개 에이전트
            {search && <span className="text-brand"> — "{search}"</span>}
          </p>
        </div>

        {/* Agent Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Bot className="mx-auto h-12 w-12 text-text-muted/30" />
            <p className="mt-4 text-text-muted">검색 결과가 없습니다</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                copied={copied === agent.id}
                onCopy={() => handleCopy(agent)}
                onSelect={() => setSelected(agent)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Agent Detail Modal */}
      {selected && (
        <AgentModal
          agent={selected}
          copied={copied === selected.id}
          onCopy={() => handleCopy(selected)}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-border-dim bg-surface py-8 mt-12">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-brand" />
            <span>&copy; {new Date().getFullYear()} Agent Hub. Built by Brown Bioteck Inc.</span>
          </div>
          <div className="flex items-center gap-4">
            <span>{AGENTS.length} agents · {CATEGORIES.length - 1} categories</span>
            <a href="https://github.com/msitarzewski/agency-agents" className="text-brand hover:underline">
              Based on agency-agents (MIT)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ─── Agent Card ───────────────────────────────────── */
function AgentCard({
  agent,
  copied,
  onCopy,
  onSelect,
}: {
  agent: Agent;
  copied: boolean;
  onCopy: () => void;
  onSelect: () => void;
}) {
  const catLabel = CATEGORIES.find((c) => c.id === agent.category)?.label ?? agent.category;
  return (
    <div
      className="group rounded-xl border border-border-dim bg-surface-card p-5 hover:border-border-hover transition-all cursor-pointer"
      onClick={onSelect}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{agent.emoji}</span>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{agent.name}</h3>
            <span className="text-[11px] text-text-muted">{catLabel}</span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }}
          className="rounded-lg p-1.5 text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
          title="Copy agent config"
        >
          {copied ? <Check className="h-4 w-4 text-emerald" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-text-secondary line-clamp-2">{agent.vibe}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {agent.capabilities.slice(0, 3).map((cap) => (
          <span
            key={cap}
            className="rounded-md bg-surface-raised px-2 py-0.5 text-[10px] text-text-muted"
          >
            {cap}
          </span>
        ))}
        {agent.capabilities.length > 3 && (
          <span className="rounded-md bg-surface-raised px-2 py-0.5 text-[10px] text-text-muted">
            +{agent.capabilities.length - 3}
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── Agent Detail Modal ───────────────────────────── */
function AgentModal({
  agent,
  copied,
  onCopy,
  onClose,
}: {
  agent: Agent;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  const catObj = CATEGORIES.find((c) => c.id === agent.category);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-2xl border border-border-dim bg-surface-raised shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with color accent */}
        <div className="h-1.5" style={{ backgroundColor: agent.color }} />
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{agent.emoji}</span>
              <div>
                <h2 className="text-lg font-bold text-text-primary">{agent.name}</h2>
                <span className="text-xs text-text-muted">
                  {catObj?.emoji} {catObj?.label}
                </span>
              </div>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-text-muted hover:text-text-primary">
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 text-sm italic text-brand">"{agent.vibe}"</p>

          <p className="mt-3 text-sm leading-relaxed text-text-secondary">{agent.description}</p>

          {/* Capabilities */}
          <div className="mt-5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-text-muted mb-2">Capabilities</h4>
            <div className="flex flex-wrap gap-2">
              {agent.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="rounded-lg border border-border-dim bg-surface-card px-2.5 py-1 text-xs text-text-secondary"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div className="mt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-text-muted mb-2">Tools</h4>
            <div className="flex flex-wrap gap-2">
              {agent.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={onCopy}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark transition-colors"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "복사됨!" : "에이전트 설정 복사"}
            </button>
            <a
              href={`https://github.com/msitarzewski/agency-agents/tree/main/agents/${agent.category}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center rounded-xl border border-border-dim px-4 py-3 text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
