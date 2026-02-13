import { getProjectData } from '../actions';
import ProjectDashboard from '@/components/project-dashboard';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface ProjectPageProps {
    params: Promise<{ name: string }>;
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
    const { name } = await params;
    const decodedName = decodeURIComponent(name);

    const data = await getProjectData(decodedName);

    if (!data) {
        return notFound();
    }

    return <ProjectDashboard
        projectName={decodedName}
        initialData={data}
        isCompleted={data.isCompleted}
    />;
}
