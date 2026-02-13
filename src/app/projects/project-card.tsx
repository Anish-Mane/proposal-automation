'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowRight, Calendar, Trash2 } from 'lucide-react';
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
import { deleteProject } from './actions';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast-simple';

export function ProjectCard({ name }: { name: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const success = await deleteProject(name);
            if (success) {
                toast(`Project "${name}" deleted successfully.`, 'success');
                setIsOpen(false);
                router.refresh();
            } else {
                toast(`Failed to delete project "${name}".`, 'error');
            }
        } catch (error) {
            console.error(error);
            toast(`Error deleting project.`, 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="relative group h-full">
            <Link href={`/projects/${encodeURIComponent(name)}`} className="block h-full">
                <Card className="glass-card hover:border-indigo-500/50 transition-all cursor-pointer overflow-hidden border-zinc-800/50 h-full">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <CardHeader className="relative pb-2">
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-2xl font-display font-bold text-white group-hover:text-indigo-400 transition-colors pr-12">
                                {name}
                            </CardTitle>
                            <div className="h-8 w-8 rounded-full bg-zinc-900 flex items-center justify-center group-hover:bg-indigo-500 transition-all absolute right-6 top-6">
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
                    <div className="h-1 bg-zinc-800 group-hover:bg-indigo-500 transition-colors w-full absolute bottom-0" />
                </Card>
            </Link>

            <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button
                            variant="destructive"
                            size="icon"
                            className="h-8 w-8 rounded-full shadow-lg hover:bg-red-600"
                            onClick={(e) => e.stopPropagation()}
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
                            <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isDeleting}>Cancel</Button>
                            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
