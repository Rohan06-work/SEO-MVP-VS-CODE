"use client";

import { useState } from "react";
import type { KeywordCluster } from "@/models/types";
import { authenticatedFetch } from "@/lib/authenticatedFetch";

interface ClusterGeneratorProps {
  projectId: string;
  seedTopic: string;
  initialClusters: KeywordCluster[];
}

export default function ClusterGenerator({ projectId, seedTopic, initialClusters }: ClusterGeneratorProps) {
  const [clusters, setClusters] = useState<KeywordCluster[]>(initialClusters);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await authenticatedFetch("/api/ai/clusters", {
        method: "POST",
        body: JSON.stringify({ projectId, seedTopic }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.error || "Unable to generate keyword clusters.");
      }

      const data = await response.json();
      setClusters(data);
    } catch (err: unknown) {
      setError((err as Error).message || "An error occurred while generating clusters.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel-card">
      <div className="section-header">
        <div>
          <h2>Keyword clusters</h2>
          <p>Generate focused SaaS keyword clusters from your seed topic.</p>
        </div>
        <button className="button primary" onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating…" : clusters.length > 0 ? "Regenerate clusters" : "Generate clusters"}
        </button>
      </div>

      {error ? <p className="message">{error}</p> : null}

      {clusters.length === 0 ? (
        <p>No clusters yet. Click generate to create keyword clusters.</p>
      ) : (
        <div className="cluster-list">
          {clusters.map((cluster) => (
            <article key={cluster.id || cluster.primary_keyword} className="cluster-card">
              <h3>{cluster.suggested_title}</h3>
              <p className="cluster-meta">
                <strong>Primary keyword:</strong> {cluster.primary_keyword}
              </p>
              <p className="cluster-meta">
                <strong>Intent:</strong> {cluster.intent}
              </p>
              <p>
                <strong>Secondary keywords:</strong> {cluster.secondary_keywords.join(", ")}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
