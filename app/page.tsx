import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "./marketing.module.css";

export const metadata: Metadata = {
  title: "AI SEO Content Factory for Research, Writing, Optimization, and Publishing",
  description:
    "Vibe SEO gives content teams one AI workspace for keyword research, briefs, drafting, SEO scoring, site audits, AI-assisted fixes, and publishing.",
  keywords: [
    "AI SEO platform",
    "SEO content workflow",
    "AI content optimization",
    "SEO audit software",
    "keyword clustering tool",
  ],
  alternates: {
    canonical: "/",
  },
};

const proofItems = [
  { value: "4 steps", label: "from keyword research to live content" },
  { value: "1 workspace", label: "for briefs, drafts, audits, and exports" },
  { value: "0 tool chaos", label: "for teams replacing scattered SEO workflows" },
];

const workflowItems = [
  {
    step: "01",
    title: "Research with intent",
    description:
      "Turn a seed topic into clusters, search intent, outlines, and supporting entities without bouncing between tools.",
  },
  {
    step: "02",
    title: "Write inside context",
    description:
      "Draft in the editor with SEO scoring, AI assistance, and version safety built directly into the writing flow.",
  },
  {
    step: "03",
    title: "Optimize with actions",
    description:
      "Fix issues from on-page SEO, AI readiness, and internal links with one-click suggestions instead of manual guesswork.",
  },
  {
    step: "04",
    title: "Publish without rework",
    description:
      "Export clean markdown or HTML, carry metadata with you, and keep the entire campaign visible in one place.",
  },
];

const capabilityCards = [
  {
    icon: "AI",
    title: "Campaign-first workspace",
    description:
      "Projects, keyword clusters, article drafts, scan history, and publishing outputs stay connected instead of living in different screens.",
  },
  {
    icon: "UX",
    title: "Editor built for momentum",
    description:
      "A focused writing surface, collapsible side rail, AI shortcuts, autosave, version checkpoints, and publish actions reduce friction at every stage.",
  },
  {
    icon: "SEO",
    title: "Actionable optimization",
    description:
      "Scoring, recommendations, AI readiness, and audit issues are translated into prioritized fixes with clearer impact framing.",
  },
];

const comparisonCards = [
  {
    title: "Before Vibe SEO",
    items: [
      "Research in one tab, writing in another, audits in a third.",
      "SEO reports full of warnings but no fast path to fix them.",
      "Draft quality depends on whoever remembers the process best.",
    ],
  },
  {
    title: "With Vibe SEO",
    items: [
      "One guided workflow from idea to published asset.",
      "AI-assisted fixes that connect directly to the editor.",
      "A cleaner handoff between strategist, writer, and optimizer.",
    ],
  },
];

const useCases = [
  {
    icon: "01",
    title: "SaaS content teams",
    description:
      "Map product-led content opportunities, create briefs faster, and keep every article aligned with intent and conversion goals.",
  },
  {
    icon: "02",
    title: "Agencies",
    description:
      "Run repeatable SEO operations across multiple clients with clearer visibility, faster drafting, and easier reporting.",
  },
  {
    icon: "03",
    title: "Growth operators",
    description:
      "Use AI to compress the time between keyword discovery, content production, technical review, and launch.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Vibe SEO",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "An AI-powered SEO content platform for keyword research, content generation, optimization, audits, and publishing workflows.",
  offers: {
    "@type": "Offer",
    price: "99",
    priceCurrency: "USD",
  },
  featureList: [
    "Keyword research and clustering",
    "AI content drafting",
    "SEO scoring and optimization",
    "Site audits and AI readiness analysis",
    "Publishing and export workflows",
  ],
};

export default function HomePage() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrowPill}>AI SEO Content Factory</span>
              <h1 className={styles.heroTitle}>
                A smoother way to plan, write, optimize, and publish SEO content.
              </h1>
              <p className={styles.heroLead}>
                Vibe SEO turns a messy SEO stack into one guided operating system for research,
                drafting, on-page optimization, audits, AI-assisted fixes, and launch-ready export.
              </p>
              <div className={styles.heroActions}>
                <Link href="/login" className="btn btn-primary btn-lg">
                  Start free workspace
                </Link>
                <Link href="/product" className="btn btn-secondary btn-lg">
                  Explore the platform
                </Link>
              </div>
              <div className={styles.proofRow}>
                {proofItems.map((item) => (
                  <div key={item.label} className={styles.proofCard}>
                    <span className={styles.proofValue}>{item.value}</span>
                    <p className={styles.proofLabel}>{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.heroPanel}>
              <div className={styles.heroPanelTop}>
                <div>
                  <div className={styles.panelPill}>
                    <span className={styles.panelDot} />
                    Live workflow
                  </div>
                </div>
                <span className={styles.tag}>Campaign health +86</span>
              </div>
              <div className={styles.window}>
                <div className={styles.windowRow}>
                  <div className={styles.windowLabel}>Research</div>
                  <div className={styles.windowCard}>
                    <h4>Keyword cluster: AI SEO onboarding</h4>
                    <p>Intent mapped, outline generated, and missing entities surfaced.</p>
                  </div>
                </div>
                <div className={styles.windowRow}>
                  <div className={styles.windowLabel}>Editor</div>
                  <div className={styles.windowCardAccent}>
                    <h4>Draft score 84 / 100</h4>
                    <p>AI suggests stronger headings, internal links, and a tighter introduction.</p>
                  </div>
                </div>
                <div className={styles.windowRow}>
                  <div className={styles.windowLabel}>Launch</div>
                  <div className={styles.windowCard}>
                    <h4>Export package ready</h4>
                    <p>Markdown, HTML, metadata, and version snapshot prepared for publishing.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SectionContainer>
      </section>

      <section className={styles.sectionAccent}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.sectionLabel}>Unified workflow</span>
              <h2 className={styles.sectionTitle}>The platform is designed around completion, not feature sprawl.</h2>
              <p className={styles.sectionLead}>
                The strongest ideas from the template references all had one thing in common:
                sections were clearly framed, visually confident, and easy to scan. This workflow
                now carries that same clarity across the whole product story.
              </p>
            </div>
          </div>
          <div className={styles.timeline}>
            {workflowItems.map((item) => (
              <div key={item.step} className={styles.timelineItem}>
                <div className={styles.timelineStep}>{item.step}</div>
                <h3 className={styles.timelineTitle}>{item.title}</h3>
                <p className={styles.timelineText}>{item.description}</p>
              </div>
            ))}
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.sectionLabel}>Why it feels better</span>
              <h2 className={styles.sectionTitle}>A product shell that finally matches the ambition of the platform.</h2>
              <p className={styles.sectionLead}>
                The redesign leans into stronger hierarchy, layered framing, and clearer B2B
                storytelling so the UI feels intentional on first load, not just functional after login.
              </p>
            </div>
          </div>
          <div className={styles.grid3}>
            {capabilityCards.map((card) => (
              <article key={card.title} className={styles.featureCard}>
                <span className={styles.cardIcon}>{card.icon}</span>
                <h3 className={styles.cardTitle}>{card.title}</h3>
                <p className={styles.cardText}>{card.description}</p>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>

      <section className={styles.sectionMuted}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.sectionGrid}>
            {comparisonCards.map((card) => (
              <article key={card.title} className={styles.comparisonCard}>
                <span className={styles.sectionLabel}>{card.title}</span>
                <h3 className={styles.cardTitle}>{card.title === "Before Vibe SEO" ? "Fragmented work" : "Confident execution"}</h3>
                <ul className={styles.featureList}>
                  {card.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.sectionLabel}>Built for real teams</span>
              <h2 className={styles.sectionTitle}>Designed around the way modern SEO work actually happens.</h2>
              <p className={styles.sectionLead}>
                Whether the bottleneck is research, production, optimization, or publishing, the
                product gives each team a clearer operating path with less cognitive overhead.
              </p>
            </div>
          </div>
          <div className={styles.grid3}>
            {useCases.map((item) => (
              <article key={item.title} className={styles.processCard}>
                <span className={styles.cardIcon}>{item.icon}</span>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardText}>{item.description}</p>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.ctaBand}>
            <div className={styles.ctaBandInner}>
              <div>
                <span className={styles.sectionLabel}>Launch faster</span>
                <h2 className={styles.cardTitle}>See the redesigned workflow inside the app.</h2>
                <p className={styles.mutedText}>
                  Start with one campaign, generate a brief, create a draft, fix SEO issues, and export
                  the finished asset without breaking your flow.
                </p>
              </div>
              <Link href="/login" className="btn btn-dark btn-lg">
                Open the workspace
              </Link>
            </div>
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
