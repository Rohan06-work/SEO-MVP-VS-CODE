'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ClusterGenerator from '@/components/ClusterGenerator';
import ArticleGenerator from '@/components/ArticleGenerator';
import ArticleList from '@/components/ArticleList';
import { fetchProjectById } from '@/services/projects';
import { fetchClusters } from '@/services/clusters';
import { fetchArticles } from '@/services/articles';
import type { Article, KeywordCluster, Project } from '@/models/types';

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;

  const [project, setProject] = useState<Project | null>(null);
  const [clusters, setClusters] = useState<KeywordCluster[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProject() {
      setLoading(true);
      setError(null);

      try {
        const projectData = await fetchProjectById(projectId);

        if (!projectData) {
          if (mounted) {
            setProject(null);
            setClusters([]);
            setArticles([]);
          }
          return;
        }

        const [clusterData, articleData] = await Promise.all([
          fetchClusters(projectId),
          fetchArticles(projectId),
        ]);

        if (!mounted) {
          return;
        }

        setProject(projectData);
        setClusters(clusterData);
        setArticles(articleData);
      } catch (loadError: unknown) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load project.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    if (projectId) {
      void loadProject();
    }

    return () => {
      mounted = false;
    };
  }, [projectId]);

  if (loading) {
    return (
      <main className="page-shell">
        <div className="panel-card">
          <h1>Loading project...</h1>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-shell">
        <div className="panel-card">
          <h1>Unable to load project</h1>
          <p>{error}</p>
          <Link className="button secondary" href="/projects">
            Back to projects
          </Link>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="page-shell">
        <div className="panel-card">
          <h1>Project not found</h1>
          <Link className="button secondary" href="/projects">
            Back to projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <div className="panel-card">
        <div className="section-header">
          <div>
            <h1>{project.name}</h1>
            <p>Seed topic: {project.seed_topic}</p>
          </div>
          <Link className="button secondary" href="/projects">
            Back to projects
          </Link>
        </div>
      </div>
      <div className="dashboard-grid">
        <ClusterGenerator projectId={project.id} seedTopic={project.seed_topic} initialClusters={clusters} />
        <ArticleGenerator projectId={project.id} clusters={clusters} />
      </div>
      <ArticleList articles={articles} />
    </main>
  );
}
