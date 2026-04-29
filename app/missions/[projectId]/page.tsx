import { redirect } from 'next/navigation';

interface MissionDetailPageProps {
  params: {
    projectId: string;
  };
}

export default function MissionDetailPage({ params }: MissionDetailPageProps) {
  redirect(`/projects/${params.projectId}`);
}
