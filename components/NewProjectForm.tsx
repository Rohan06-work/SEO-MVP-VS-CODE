"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/services/projects";

export default function NewProjectForm() {
  const [name, setName] = useState("");
  const [seedTopic, setSeedTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const project = await createProject(name.trim(), seedTopic.trim());
      router.push(`/projects/${project.id}`);
    } catch (error: unknown) {
      setMessage((error as Error).message || "Unable to create project.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel-card">
      <h1>Create a new project</h1>
      <p>Start with your seed topic and generate keyword clusters from it.</p>
      <form onSubmit={handleSubmit} className="auth-form">
        <label>
          Project name
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Seed topic or keyword
          <input value={seedTopic} onChange={(event) => setSeedTopic(event.target.value)} required />
        </label>
        <button className="button primary" type="submit" disabled={loading}>
          {loading ? "Creating…" : "Create project"}
        </button>
        {message ? <p className="message">{message}</p> : null}
      </form>
    </div>
  );
}
