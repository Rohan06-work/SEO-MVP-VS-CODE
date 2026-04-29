import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "Solutions for SaaS Teams, Agencies, and Growth Operators",
  description:
    "See how Vibe SEO supports SaaS marketing teams, agencies, and growth operators with a smoother AI-assisted SEO workflow.",
  alternates: {
    canonical: "/solutions",
  },
};

const audiences = [
  {
    icon: "S",
    title: "SaaS marketing teams",
    description:
      "Build product-led content programs around features, use cases, comparisons, and bottom-funnel search intent.",
    items: ["Map campaigns to product lines", "Write faster with brand context", "Keep SEO fixes inside the draft"],
  },
  {
    icon: "A",
    title: "Agencies",
    description:
      "Give strategists and writers one cleaner system for campaign setup, draft creation, audits, and reporting.",
    items: ["Repeatable client workflow", "Shared scan history", "Clearer publish handoff"],
  },
  {
    icon: "G",
    title: "Growth operators",
    description:
      "Compress the cycle from idea to traffic-driving page with less setup and fewer missed optimization steps.",
    items: ["Prioritized next actions", "Fast AI-assisted edits", "Better launch readiness"],
  },
];

export default function SolutionsPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrowPill}>Solutions</span>
              <h1 className={styles.heroTitle}>A workflow that adapts to the team behind the content.</h1>
              <p className={styles.heroLead}>
                The product is structured so strategists, writers, growth teams, and agencies can
                move through one shared system without losing context or duplicating effort.
              </p>
              <div className={styles.heroActions}>
                <Link href="/product" className="btn btn-primary btn-lg">
                  See platform details
                </Link>
                <Link href="/login" className="btn btn-secondary btn-lg">
                  Try the workspace
                </Link>
              </div>
            </div>

            <div className={styles.heroPanel}>
              <div className={styles.heroPanelTop}>
                <div>
                  <h2 className={styles.panelTitle}>What changes across teams</h2>
                  <p className={styles.panelSubtitle}>The workflow stays consistent. The use case changes.</p>
                </div>
              </div>
              <ul className={styles.bulletList}>
                <li>Agencies need repeatability and reporting clarity.</li>
                <li>SaaS teams need product context and conversion alignment.</li>
                <li>Growth operators need speed without sacrificing structure.</li>
              </ul>
            </div>
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.grid3}>
            {audiences.map((audience) => (
              <article key={audience.title} className={styles.featureCard}>
                <span className={styles.cardIcon}>{audience.icon}</span>
                <h2 className={styles.cardTitle}>{audience.title}</h2>
                <p className={styles.cardText}>{audience.description}</p>
                <ul className={styles.featureList}>
                  {audience.items.map((item) => (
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
                <span className={styles.sectionLabel}>One clearer operating model</span>
                <h2 className={styles.cardTitle}>The product now leads people through the work, not around it.</h2>
                <p className={styles.mutedText}>
                  Better section framing, clearer actions, and stronger workflow continuity make the
                  experience easier to understand for every type of customer.
                </p>
              </div>
              <Link href="/pricing" className="btn btn-dark btn-lg">
                Compare plans
              </Link>
            </div>
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
