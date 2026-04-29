import type { Metadata } from "next";
import Link from "next/link";
import { SectionContainer } from "@/components/layout";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: "Contact Vibe SEO",
  description:
    "Contact the Vibe SEO team for product questions, onboarding help, workflow support, or plan guidance.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <SectionContainer maxWidth="lg" padding="xl">
          <div className={styles.contactLayout}>
            <div className={styles.contactCard}>
              <span className={styles.eyebrowPill}>Contact</span>
              <h1 className={styles.sectionTitle}>Let’s get your SEO workflow into a better shape.</h1>
              <p className={styles.sectionLead}>
                Reach out if you need help choosing a plan, improving your setup, or understanding how
                to fit Vibe SEO into your content process.
              </p>
              <div className={styles.contactMeta}>
                <div className={styles.metaBlock}>
                  <h3>Best for</h3>
                  <p>Product demos, onboarding questions, team rollout planning, and workflow guidance.</p>
                </div>
                <div className={styles.metaBlock}>
                  <h3>Prefer to explore first?</h3>
                  <p>Start in the product overview and pricing pages, then jump straight into the workspace.</p>
                </div>
              </div>
            </div>

            <div className={styles.contactCard}>
              <form className={styles.contactForm}>
                <div className={styles.fieldGrid}>
                  <div>
                    <label htmlFor="name">Name</label>
                    <input id="name" type="text" placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="email">Work email</label>
                    <input id="email" type="email" placeholder="you@company.com" />
                  </div>
                </div>
                <div>
                  <label htmlFor="company">Company</label>
                  <input id="company" type="text" placeholder="Company or team" />
                </div>
                <div>
                  <label htmlFor="message">How can we help?</label>
                  <textarea id="message" rows={6} placeholder="Tell us what you are trying to improve." />
                </div>
                <button type="submit" className="btn btn-dark btn-lg">
                  Send message
                </button>
              </form>
              <div className={styles.divider} />
              <Link href="/login" className="btn btn-secondary btn-lg">
                Open the workspace instead
              </Link>
            </div>
          </div>
        </SectionContainer>
      </section>
    </div>
  );
}
