"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { KeywordCluster } from "@/models/types";
import { authenticatedFetch } from "@/lib/authenticatedFetch";

interface ArticleGeneratorProps {
  projectId: string;
  clusters: KeywordCluster[];
}

export default function ArticleGenerator({ projectId, clusters }: ArticleGeneratorProps) {
  const [selectedClusterId, setSelectedClusterId] = useState(clusters[0]?.id ?? "");
  const [keyword, setKeyword] = useState(clusters[0]?.primary_keyword ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleClusterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const clusterId = event.target.value;
    const cluster = clusters.find((item) => item.id === clusterId);
    setSelectedClusterId(clusterId);
    setKeyword(cluster?.primary_keyword ?? "");
    setMessage(null);
  };

  const handleGenerateArticle = async () => {
    if (!selectedClusterId || !keyword) {
      setMessage("Choose a cluster and a keyword before generating.");
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await authenticatedFetch("/api/ai/outlines", {
        method: "POST",
        body: JSON.stringify({ projectId, clusterId: selectedClusterId, keyword }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload?.error || "Unable to generate article outline.");
      }

      setMessage("Article outline generated successfully.");
      router.refresh();
    } catch (err: unknown) {
      setMessage((err as Error).message || "An error occurred while generating the outline.");
    } finally {
      setLoading(false);
    }
  };

  if (clusters.length === 0) {
    return (
      <section className="panel-card">
        <h2>Article draft</h2>
        <p>Generate a draft outline after you create keyword clusters.</p>
      </section>
    );
  }

  return (
    <section className="panel-card">
      <div className="section-header">
        <div>
          <h2>Article outline</h2>
          <p>Generate a brief and outline for a selected keyword cluster.</p>
        </div>
        <button className="button primary" onClick={handleGenerateArticle} disabled={loading}>
          {loading ? "Generating outline…" : "Generate outline"}
        </button>
      </div>

      <div className="form-grid">
        <label>
          Cluster
          <select value={selectedClusterId} onChange={handleClusterChange}>
            {clusters.map((cluster) => (
              <option key={cluster.id} value={cluster.id}>
                {cluster.suggested_title}
              </option>
            ))}
          </select>
        </label>

        <label>
          Keyword
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} />
        </label>
      </div>

      {message ? <p className="message">{message}</p> : null}
    </section>
  );
}
