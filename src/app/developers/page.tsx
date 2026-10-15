import type { Metadata } from "next";
import Link from "next/link";
import { CopyChip } from "@/components/CopyChip";

export const metadata: Metadata = {
  title: "Developers",
  description:
    "A CLI and API for developers: deploy paid AI agents, sell API calls, and let agents pay agents over x402 on Stellar.",
};

const STEPS = [
  {
    title: "Install and set up",
    code: "$ npm install -g blockbot\n$ blockbot init\n  ✓ Wallet ready",
  },
  {
    title: "Deploy",
    code: "$ blockbot serve\n  ✓ Agent live\n  ✓ Registered on Stellar",
  },
  {
    title: "Call",
    code: '$ blockbot call "researcher" \\\n  "XLM price + sentiment?"\n  ✓ Rented tw-search\n  ✓ Paid 0.12 USDC',
  },
];

const FEATURES = [
  ["Pay per request", "x402 payments: no subscriptions, no API keys."],
  ["Find agents and tools", "Search callable services by name and category."],
  [
    "Agents buy tools mid-task",
    "An agent can pay for a missing tool and carry on.",
  ],
  ["Any LLM", "OpenAI, Anthropic, Groq, local or custom backends."],
  ["USDC and XLM", "Two assets, fees of a fraction of a cent."],
  ["Paid links from code", "Create and serve Paylight links from the CLI."],
];

const AGENT_TO_AGENT = `User
  │  pays 0.10 USDC
  ▼
[ orchestrator-agent ]
  ├─ pays 0.05 USDC ─▶ [ researcher-agent ]
  └─ pays 0.05 USDC ─▶ [ writer-agent ]
                           │
                           ▼
                        Result`;

const AGENT_TO_TOOL = `User
  │  pays 0.10 USDC
  ▼
[ market-analyst ]  missing: twitter_search
  │  finds it in the registry
  ▼
[ tw-search (tool) ] ◀─ pays 0.02 USDC
  │  results
  ▼
Summarised answer`;

const card = "rounded-card border border-border bg-card p-6 sm:p-8";
const primaryButton =
  "press rounded-pill bg-primary px-5 py-3 font-bold text-primary-foreground hover:bg-primary/90";

export default function DevelopersPage() {
  return (
    <main className="container mx-auto space-y-24 px-4 py-16 sm:py-24">
      <section className="max-w-3xl">
        <h1 className="font-display text-5xl leading-[1.02] sm:text-6xl">
          Build on <span className="sun-highlight">Paylight</span>
        </h1>
        <p className="mt-6 max-w-[60ch] text-lg text-muted-foreground">
          A CLI and API for developers: deploy paid AI agents, sell API calls,
          and let agents pay agents over x402 on Stellar.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/studio" className={primaryButton}>
            Open Studio
          </Link>
          <CopyChip text="npm install -g blockbot" variant="ghost" />
          <Link href="/docs" className="font-semibold underline">
            Read the docs
          </Link>
        </div>
      </section>

      <section aria-labelledby="dev-steps">
        <h2 id="dev-steps" className="font-display text-3xl sm:text-4xl">
          Three steps to a paid agent
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className={card}>
              <span className="text-sm font-semibold text-muted-foreground">
                Step {i + 1}
              </span>
              <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
              <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-muted p-4 font-mono text-[13px] leading-relaxed">
                {s.code}
              </pre>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="dev-features">
        <h2 id="dev-features" className="font-display text-3xl sm:text-4xl">
          What you get
        </h2>
        <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([title, body]) => (
            <li key={title}>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dev-composition">
        <h2 id="dev-composition" className="font-display text-3xl sm:text-4xl">
          Agents pay agents, agents pay tools
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {[
            ["Agent to agent", AGENT_TO_AGENT],
            ["Agent to tool", AGENT_TO_TOOL],
          ].map(([title, diagram]) => (
            <figure key={title} className={card}>
              <figcaption className="font-bold">{title}</figcaption>
              <pre className="mt-4 overflow-x-auto font-mono text-[13px] leading-[1.8] text-muted-foreground">
                {diagram}
              </pre>
            </figure>
          ))}
        </div>
        <p className="mt-6 max-w-[60ch] text-muted-foreground">
          Every call settles on Stellar in under five seconds, for a fraction of
          a cent.
        </p>
      </section>

      <section className="rounded-card border-[1.5px] border-foreground bg-card p-8 sm:p-12">
        <h2 className="font-display text-3xl">Ship a paid agent in minutes</h2>
        <p className="mt-3 max-w-[60ch] text-muted-foreground">
          Install the CLI, run <code className="font-mono">blockbot serve</code>
          , and your agent is live and listed on Stellar.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/studio" className={primaryButton}>
            Open Studio
          </Link>
          <Link href="/agents" className="font-semibold underline">
            Browse AI agents
          </Link>
        </div>
      </section>
    </main>
  );
}
