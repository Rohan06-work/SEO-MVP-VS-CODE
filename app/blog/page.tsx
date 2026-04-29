import type { Metadata } from "next";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "SEO Resources, Guides, and Content Operations Insights",
  description:
    "Read guides, playbooks, and best practices for AI-powered SEO content strategy, optimization, and publishing workflows.",
  alternates: {
    canonical: "/blog",
  },
};

const resources = [
  {
    type: "Guide",
    title: "How to build an AI-assisted SEO workflow that still feels editorially strong",
    summary:
      "A practical framework for keeping strategy, drafting, optimization, and publishing connected without adding tool fatigue.",
  },
  {
    type: "Playbook",
    title: "The SEO content brief stack that produces better first drafts",
    summary:
      "What to include in briefs so your AI-generated outlines and articles come out stronger from the start.",
  },
  {
    type: "Checklist",
    title: "A launch-readiness checklist for ranking pages before they go live",
    summary:
      "The highest-value checks to run on metadata, structure, internal links, AI readiness, and export quality before publishing.",
  },
];

export default function BlogPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.eyebrowPill}>Resources</span>
              <h1 className={styles.sectionTitle}>Guidance for teams building a better SEO content operation.</h1>
              <p className={styles.sectionLead}>
                The resource hub is framed to support the same product narrative as the platform:
                clearer workflows, smarter optimization, and faster movement from idea to published asset.
              </p>
            </div>
          </div>
          <div className={styles.resourceGrid}>
            {resources.map((resource) => (
              <article key={resource.title} className={styles.resourceCard}>
                <div className={styles.resourceMeta}>
                  <span className={styles.tag}>{resource.type}</span>
                </div>
                <h2 className={styles.cardTitle}>{resource.title}</h2>
                <p className={styles.cardText}>{resource.summary}</p>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
