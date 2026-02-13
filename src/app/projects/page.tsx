import { getProjectList } from './actions';
import { getAllEstimates } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, ArrowRight, Calendar, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
import { ProjectCard } from './project-card';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
    const projects = await getProjectList();
    const estimates = await getAllEstimates();
    const totalEstimates = estimates.length;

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

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="glass-card bg-indigo-500/5 border-indigo-500/10">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Total Proposals</CardTitle>
                        <FileSpreadsheet className="h-4 w-4 text-indigo-400" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-display font-bold text-white mb-1">{totalEstimates}</div>
                        <p className="text-xs text-muted-foreground">Across all estimate sheets</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {projects.length === 0 ? (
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
                    projects.map((name) => (
                        <ProjectCard key={name} name={name} />
                    ))
                )}
            </div>
        </div>
    );
}
