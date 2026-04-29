import { PageHeader } from "@/components/ui/PageHeader";
import ProjectForm from "@/components/ProjectForm";

export default function NewProjectPage() {
  return (
    <main className="page-shell">
      <PageHeader
        title="Create New Project"
        description="Analyze keywords and build strategic clusters for your content strategy."
      />
      <ProjectForm />
    </main>
  );
}
