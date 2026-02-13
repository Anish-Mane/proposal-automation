import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div className="p-8 md:p-12 space-y-12 min-h-screen">
            <div className="flex justify-between items-center">
                <div className="space-y-2">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-4 w-96" />
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                <Card className="glass-card">
                    <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-8 w-16 mb-1" />
                        <Skeleton className="h-3 w-32" />
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Card key={i} className="glass-card h-48 relative overflow-hidden">
                        <CardHeader>
                            <div className="flex justify-between">
                                <Skeleton className="h-8 w-3/4" />
                                <Skeleton className="h-8 w-8 rounded-full" />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-4">
                            <Skeleton className="h-3 w-32" />
                            <Skeleton className="h-5 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
