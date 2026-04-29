import Link from "next/link";
import { Button } from "@/components/ui";
import { SectionContainer } from "@/components/layout";

export default function NotFound() {
  return (
    <SectionContainer maxWidth="lg" padding="xl">
      <div className="animate-fade-in" style={{ textAlign: 'center', paddingTop: 'var(--space-5xl)' }}>
        <div style={{ fontSize: '4rem', marginBottom: 'var(--space-lg)' }}>🔍</div>
        <h1 style={{ marginBottom: 'var(--space-md)' }}>Page Not Found</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3xl)' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link href="/">
          <Button variant="primary" size="lg">
            Back to Home
          </Button>
        </Link>
      </div>
    </SectionContainer>
  );
}
