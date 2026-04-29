import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "About Vibe SEO",
  description:
    "Learn how Vibe SEO is building a calmer, faster, and more connected AI-powered SEO content workflow for modern teams.",
  alternates: {
    canonical: "/about",
  },
};

const values = [
  {
    icon: "01",
    title: "Clarity over clutter",
    description:
      "We believe product power should show up as smoother decisions and cleaner workflows, not more panels competing for attention.",
  },
  {
    icon: "02",
    title: "AI with control",
    description:
      "The goal is not to flood users with automation. It is to give them faster, safer paths to strong content and SEO decisions.",
  },
  {
    icon: "03",
    title: "Operational SEO",
    description:
      "SEO is strongest when research, writing, optimization, and publishing are treated as one connected system.",
  },
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className={styles.eyebrowPill}>About</span>
              <h1 className={styles.heroTitle}>We are building a better operating system for SEO content teams.</h1>
              <p className={styles.heroLead}>
                Vibe SEO exists to replace scattered SEO execution with one calmer, more accountable
                product experience that helps teams go from opportunity to published asset with less friction.
              </p>
              <div className={styles.heroActions}>
                <Link href="/product" className="btn btn-primary btn-lg">
                  Explore the platform
                </Link>
                <Link href="/contact" className="btn btn-secondary btn-lg">
                  Talk to us
                </Link>
              </div>
            </div>

            <div className={styles.heroPanel}>
              <div className={styles.heroPanelTop}>
                <div>
                  <h2 className={styles.panelTitle}>What we care about</h2>
                  <p className={styles.panelSubtitle}>Better systems beat more noise.</p>
                </div>
              </div>
              <ul className={styles.bulletList}>
                <li>Reduce friction from research through publishing.</li>
                <li>Make SEO insights easier to act on inside the workflow.</li>
                <li>Help teams produce stronger content with less cognitive overload.</li>
              </ul>
            </div>
          </div>
        </SectionContainer>
      </section>

      <section className={styles.section}>
        <SectionContainer maxWidth="lg" padding="lg">
          <div className={styles.grid3}>
            {values.map((value) => (
              <article key={value.title} className={styles.valueCard}>
                <span className={styles.cardIcon}>{value.icon}</span>
                <h2 className={styles.cardTitle}>{value.title}</h2>
                <p className={styles.cardText}>{value.description}</p>
              </article>
            ))}
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
