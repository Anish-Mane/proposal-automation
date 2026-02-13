import { getProjectList } from './actions';
import { getAllEstimates } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, ArrowRight, Calendar, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { ProjectCard } from './project-card';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
    const { active, completed } = await getProjectList();

    return (
        <div className="p-8 md:p-12 space-y-12 min-h-screen">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-4xl font-display font-bold tracking-tight text-white flex items-center gap-3">
                        <FolderKanban className="w-8 h-8 text-indigo-500" />
                        Active Projects
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Track procurement and consumption for ongoing deployments.
                    </p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {active.length === 0 ? (
                    <Card className="glass-card col-span-full py-24 text-center">
                        <CardContent className="space-y-4">
                            <div className="h-16 w-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                                <FolderKanban className="w-8 h-8 text-zinc-500" />
                            </div>
                            <p className="text-muted-foreground text-lg">No active projects found.</p>
                            <Link href="/procurement">
                                <Button variant="outline" className="border-zinc-800 hover:bg-zinc-800">
                                    Start from Procurement
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    active.map((name) => (
                        <ProjectCard key={name} name={name} />
                    ))
                )}
            </div>

            {completed.length > 0 && (
                <div className="space-y-8 pt-12 border-t border-zinc-800/50">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-display font-bold tracking-tight text-white/50 flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-green-500/50" />
                            Completed Projects
                        </h2>
                        <p className="text-muted-foreground text-sm">
                            Archived projects. Read-only access.
                        </p>
                    </div>
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {completed.map((name) => (
                            <ProjectCard key={name} name={name} isCompleted={true} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
