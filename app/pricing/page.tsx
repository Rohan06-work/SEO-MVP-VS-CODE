import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "Pricing for AI SEO Content Operations",
  description:
    "Transparent pricing for solo operators, growth teams, and agencies using Vibe SEO for AI-powered SEO content workflows.",
  alternates: {
    canonical: "/pricing",
  },
};

const plans = [
  {
    name: "Starter",
    price: "$99",
    unit: "/month",
    description: "For solo operators validating a smarter SEO workflow.",
    features: ["1 workspace", "AI drafting and scoring", "Core audits and scan history", "Markdown and HTML export"],
  },
  {
    name: "Growth",
    price: "$399",
    unit: "/month",
    description: "For teams building a repeatable content engine with higher volume.",
    features: ["Unlimited projects", "Advanced AI and optimization workflows", "Priority processing", "Collaboration-ready workflow"],
    featured: true,
  },
  {
    name: "Agency",
    price: "Custom",
    unit: "",
    description: "For multi-client delivery, shared visibility, and tailored usage limits.",
    features: ["Client-friendly reporting", "Custom usage limits", "White-glove onboarding", "Dedicated support"],
  },
];

export default function PricingPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <span className={styles.eyebrowPill}>Pricing</span>
              <h1 className={styles.sectionTitle}>Pricing that matches the maturity of your SEO workflow.</h1>
              <p className={styles.sectionLead}>
                Start lean, grow into a full team workspace, and keep usage, optimization, and
                publishing in one product instead of paying for fragmented tools.
              </p>
            </div>
          </div>
          <div className={styles.pricingGrid}>
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`${styles.pricingCard} ${plan.featured ? styles.pricingFeatured : ""}`.trim()}
              >
                {plan.featured ? <span className={styles.pricingBadge}>Most chosen</span> : null}
                <span className={styles.sectionLabel}>{plan.name}</span>
                <h2 className={styles.cardTitle}>{plan.name}</h2>
                <div className={styles.planPrice}>
                  <span className={styles.planAmount}>{plan.price}</span>
                  {plan.unit ? <span className={styles.planUnit}>{plan.unit}</span> : null}
                </div>
                <p className={styles.cardText}>{plan.description}</p>
                <ul className={styles.pricingList}>
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Link href="/login" className={`btn ${plan.featured ? "btn-dark" : "btn-secondary"} btn-lg`}>
                  Get started
                </Link>
              </article>
            ))}
          </div>
          <p className={styles.sectionFootnote}>
            All plans include secure authentication, usage tracking, and the redesigned command center workflow.
          </p>
        </SectionContainer>
      </section>
    </div>
  );
}
