"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchProjects } from "@/services/projects";
import type { Project } from "@/models/types";

interface ProjectListProps {
  basePath?: '/projects' | '/missions';
}

export default function ProjectList({ basePath = '/projects' }: ProjectListProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProjects() {
      setLoading(true);
      try {
        const data = await fetchProjects();
        setProjects(data);
      } catch (err) {
        setError((err as Error).message || "Unable to load projects.");
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, []);

  if (loading) {
    return <p>Loading projects…</p>;
  }

  if (error) {
    return <p className="message">{error}</p>;
  }

  if (projects.length === 0) {
    return (
      <div className="panel-card">
        <h2>No projects yet</h2>
        <p>Create your first SEO content project and generate keyword clusters.</p>
        <Link className="button primary" href="/projects/new">
          Create project
        </Link>
      </div>
    );
  }

  return (
      <div className="project-grid">
      {projects.map((project) => (
        <Link className="card" key={project.id} href={`${basePath}/${project.id}`}>
          <h2>{project.name}</h2>
          <p>{project.seed_topic}</p>
          <p className="meta">Created {new Date(project.created_at).toLocaleDateString()}</p>
        </Link>
      ))}
    </div>
  );
}
