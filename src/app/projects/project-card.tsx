'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowRight, Calendar, Trash2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { deleteProject, completeProject } from './actions';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast-simple';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
    name: string;
    isCompleted?: boolean;
}

export function ProjectCard({ name, isCompleted = false }: ProjectCardProps) {
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const { toast } = useToast();
    const router = useRouter();

    const handleDelete = async () => {
        setIsProcessing(true);
        try {
            const success = await deleteProject(name);
            if (success) {
                toast(`Project "${name}" deleted successfully.`, 'success');
                setIsDeleteDialogOpen(false);
                router.refresh();
            } else {
                toast(`Failed to delete project "${name}".`, 'error');
            }
        } catch (error) {
            console.error(error);
            toast(`Error deleting project.`, 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleComplete = async () => {
        setIsProcessing(true);
        try {
            const success = await completeProject(name);
            if (success) {
                toast(`Project "${name}" marked as completed.`, 'success');
                setIsCompleteDialogOpen(false);
                router.refresh();
            } else {
                toast(`Failed to complete project "${name}".`, 'error');
            }
        } catch (error) {
            console.error(error);
            toast(`Error completing project.`, 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="relative group h-full">
            <Link href={isCompleted ? '#' : `/projects/${encodeURIComponent(name)}`} className={cn("block h-full", isCompleted && "pointer-events-none")}>
                <Card className={cn(
                    "glass-card transition-all overflow-hidden border-zinc-800/50 h-full",
                    !isCompleted && "hover:border-indigo-500/50 cursor-pointer group",
                    isCompleted && "opacity-60 bg-zinc-900/30"
                )}>
                    <div className={cn(
                        "absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 transition-opacity pointer-events-none",
                        !isCompleted && "group-hover:opacity-100"
                    )} />
                    <CardHeader className="relative pb-2">
                        <div className="flex justify-between items-start">
                            <CardTitle className={cn(
                                "text-2xl font-display font-bold text-white transition-colors pr-12",
                                !isCompleted && "group-hover:text-indigo-400"
                            )}>
                                {name}
                            </CardTitle>
                            {!isCompleted && (
                                <div className="h-8 w-8 rounded-full bg-zinc-900 flex items-center justify-center group-hover:bg-indigo-500 transition-all absolute right-6 top-6">
                                    <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="relative space-y-6 pt-4">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest font-bold">
                            {isCompleted ? (
                                <><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> <span>Completed</span></>
                            ) : (
                                <><Calendar className="w-3.5 h-3.5 text-indigo-500" /> <span>Active Tracking</span></>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <Badge variant="secondary" className="bg-zinc-900 border border-zinc-800 text-zinc-500 text-[10px] uppercase font-bold tracking-widest px-3">
                                {isCompleted ? 'Archived' : 'Synced'}
                            </Badge>
                        </div>
                    </CardContent>
                    {!isCompleted && <div className="h-1 bg-zinc-800 group-hover:bg-indigo-500 transition-colors w-full absolute bottom-0" />}
                </Card>
            </Link>

            {!isCompleted && (
                <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
                        <DialogTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8 rounded-full shadow-lg border-green-900/50 hover:bg-green-900/20 hover:text-green-400 bg-zinc-950"
                                onClick={(e) => e.stopPropagation()}
                                title="Mark as Completed"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent onClick={(e) => e.stopPropagation()}>
                            <DialogHeader>
                                <DialogTitle>Complete Project?</DialogTitle>
                                <DialogDescription>
                                    Are you sure you want to mark <strong>{name}</strong> as completed? It will be moved to the Completed Projects section and will be read-only from the dashboard.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsCompleteDialogOpen(false)} disabled={isProcessing}>Cancel</Button>
                                <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleComplete} disabled={isProcessing}>
                                    {isProcessing ? 'Processing...' : 'Mark Complete'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                        <DialogTrigger asChild>
                            <Button
                                variant="destructive"
                                size="icon"
                                className="h-8 w-8 rounded-full shadow-lg hover:bg-red-600"
                                onClick={(e) => e.stopPropagation()}
                                title="Delete Project"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent onClick={(e) => e.stopPropagation()}>
                            <DialogHeader>
                                <DialogTitle>Delete Project?</DialogTitle>
                                <DialogDescription>
                                    Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone and will remove the project sheet permanently.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} disabled={isProcessing}>Cancel</Button>
                                <Button variant="destructive" onClick={handleDelete} disabled={isProcessing}>
                                    {isProcessing ? 'Deleting...' : 'Delete'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            )}
        </div>
    );
}
