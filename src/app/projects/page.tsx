import { getProjectList } from './actions';
import { getAllEstimates } from '../actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FolderKanban, ArrowRight, Calendar, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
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
                        <Link key={name} href={`/projects/${encodeURIComponent(name)}`}>
                            <Card className="glass-card hover:border-indigo-500/50 transition-all group cursor-pointer overflow-hidden border-zinc-800/50">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <CardHeader className="relative pb-2">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-2xl font-display font-bold text-white group-hover:text-indigo-400 transition-colors">
                                            {name}
                                        </CardTitle>
                                        <div className="h-8 w-8 rounded-full bg-zinc-900 flex items-center justify-center group-hover:bg-indigo-500 transition-all">
                                            <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="relative space-y-6 pt-4">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest font-bold">
                                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                        <span>Active Tracking</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <Badge variant="secondary" className="bg-zinc-900 border border-zinc-800 text-zinc-500 text-[10px] uppercase font-bold tracking-widest px-3">
                                            Synced
                                        </Badge>
                                    </div>
                                </CardContent>
                                <div className="h-1 bg-zinc-800 group-hover:bg-indigo-500 transition-colors w-full" />
                            </Card>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
