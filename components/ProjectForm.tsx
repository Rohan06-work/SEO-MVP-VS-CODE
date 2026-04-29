'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProject } from '@/services/projects';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card, CardHeader, CardBody, CardFooter } from './ui/Card';

interface ProjectFormProps {
  onSuccess?: (projectId: string) => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [seedTopic, setSeedTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (!name.trim() || !seedTopic.trim()) {
        setMessage({
          type: 'error',
          text: 'Please fill in all fields.',
        });
        setLoading(false);
        return;
      }

      const project = await createProject(name.trim(), seedTopic.trim());
      
      setMessage({
        type: 'success',
        text: 'Project created successfully!',
      });

      if (onSuccess) {
        onSuccess(project.id);
      } else {
        setTimeout(() => {
          router.push(`/projects/${project.id}`);
        }, 500);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unable to create project. Please try again.';
      setMessage({
        type: 'error',
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="project-form-card">
      <CardHeader>
        <h2>Create a New Project</h2>
      </CardHeader>
      
      <CardBody>
        <p>
          Start with your seed topic and generate keyword clusters from it. Our AI will analyze
          and organize keywords into strategic clusters for your content strategy.
        </p>

        <form onSubmit={handleSubmit} className="form-grid single" style={{ marginTop: '2rem' }}>
          <Input
            type="text"
            label="Project Name"
            placeholder="e.g., Digital Marketing Strategy"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
          />

          <Input
            type="text"
            label="Seed Topic or Keyword"
            placeholder="e.g., SEO optimization, content marketing"
            value={seedTopic}
            onChange={(e) => setSeedTopic(e.target.value)}
            required
            disabled={loading}
            helperText="Enter the main topic you want to explore"
          />

          {message && (
            <div className={`form-message ${message.type}`} role="alert">
              {message.text}
            </div>
          )}

          <div className="form-footer" style={{ justifyContent: 'flex-start' }}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading || !name.trim() || !seedTopic.trim()}
              isLoading={loading}
            >
              {loading ? 'Creating Project…' : 'Create Project'}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
};

export default ProjectForm;
