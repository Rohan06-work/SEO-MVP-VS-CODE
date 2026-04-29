import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "Product Overview",
  description:
    "Explore the AI SEO content workspace for keyword research, editorial planning, optimization, audits, and publishing.",
  alternates: {
    canonical: "/product",
  },
};

const productAreas = [
  {
    icon: "01",
    title: "Research",
    description:
      "Discover keyword opportunities, generate semantic clusters, and build a stronger content map from intent-first research.",
    items: ["Keyword clustering", "SEO frameworks", "Opportunity framing"],
  },
  {
    icon: "02",
    title: "Brief and draft",
    description:
      "Move from keyword to structured brief and article draft with less prompt wrangling and more editorial control.",
    items: ["AI brief builder", "Outline generation", "Version-safe drafting"],
  },
  {
    icon: "03",
    title: "Optimize",
    description:
      "See score movement in context and fix weak sections quickly with AI-assisted recommendations inside the editor.",
    items: ["Real-time SEO score", "AI readiness checks", "One-click issue fixes"],
  },
  {
    icon: "04",
    title: "Ship",
    description:
      "Export polished content packages and keep scan history, versions, and publish outputs tied to the same campaign.",
    items: ["Markdown and HTML export", "Version snapshots", "Campaign status visibility"],
  },
];

const productStats = [
  { value: "Research to draft", label: "in one surface instead of three tools" },
  { value: "Action-first reports", label: "with fixes ranked by clarity and impact" },
  { value: "Cleaner publishing", label: "with export-ready formatting and metadata" },
];

export default function ProductPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrowPill}>Platform overview</span>
              <h1 className={styles.heroTitle}>Every core SEO content action in one calmer workspace.</h1>
              <p className={styles.heroLead}>
                Vibe SEO is built to remove the handoff friction between strategy, writing,
                optimization, reporting, and publishing so your team stays in flow longer.
              </p>
              <div className={styles.heroActions}>
                <Link href="/pricing" className="btn btn-primary btn-lg">
                  View plans
                </Link>
                <Link href="/login" className="btn btn-secondary btn-lg">
                  Start free
                </Link>
              </div>
            </div>

            <div className={styles.heroPanel}>
              <div className={styles.heroPanelTop}>
                <div>
                  <h2 className={styles.panelTitle}>Product pillars</h2>
                  <p className={styles.panelSubtitle}>A more connected SEO operating system.</p>
                </div>
                <span className={styles.tag}>4 connected stages</span>
              </div>
              <div className={styles.kpiRow}>
                {productStats.map((stat) => (
                  <div key={stat.label} className={styles.statCard}>
                    <span className={styles.statValue}>{stat.value}</span>
                    <p className={styles.statLabel}>{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.sectionLabel}>Feature structure</span>
              <h2 className={styles.sectionTitle}>A product map built around how people finish work.</h2>
              <p className={styles.sectionLead}>
                The product experience is framed around connected stages so users can understand
                what to do next instead of learning a pile of isolated features.
              </p>
            </div>
          </div>
          <div className={styles.grid4}>
            {productAreas.map((area) => (
              <article key={area.title} className={styles.featureCard}>
                <span className={styles.cardIcon}>{area.icon}</span>
                <h3 className={styles.cardTitle}>{area.title}</h3>
                <p className={styles.cardText}>{area.description}</p>
                <ul className={styles.featureList}>
                  {area.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>

      <section className={styles.sectionMuted}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.ctaBand}>
            <div className={styles.ctaBandInner}>
              <div>
                <span className={styles.sectionLabel}>From messy to smooth</span>
                <h2 className={styles.cardTitle}>The dashboard and editor now work as one system.</h2>
                <p className={styles.mutedText}>
                  Keyword clustering, AI drafting, editor-side optimization, scan history, and export
                  live inside a clearer command center instead of fighting for attention across the UI.
                </p>
              </div>
              <Link href="/dashboard" className="btn btn-dark btn-lg">
                See the dashboard
              </Link>
            </div>
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
