import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Paintbrush, Type, Layout, Component } from 'lucide-react';

export default function DesignPreviewPage() {
    return (
        <div className="min-h-screen bg-background text-foreground p-8 md:p-12 space-y-12">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1 className="text-4xl font-display font-bold tracking-tight text-white mb-2">Design System Preview</h1>
                    <p className="text-lg text-muted-foreground">
                        Visual manifestation of the <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono text-sm">DESIGN.md</code> context extracted from your project.
                    </p>
                </div>

                <Tabs defaultValue="colors" className="space-y-8">
                    <TabsList className="bg-zinc-900/50 border border-zinc-800 p-1 h-auto rounded-xl">
                        <TabsTrigger value="colors" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2">
                            <Paintbrush className="w-4 h-4" /> Colors
                        </TabsTrigger>
                        <TabsTrigger value="typography" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2">
                            <Type className="w-4 h-4" /> Typography
                        </TabsTrigger>
                        <TabsTrigger value="components" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2">
                            <Component className="w-4 h-4" /> Components
                        </TabsTrigger>
                        <TabsTrigger value="layout" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-lg px-4 py-2">
                            <Layout className="w-4 h-4" /> Cards & Layout
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="colors" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <ColorCard name="Background" hex="#09090b" className="bg-[#09090b] border-zinc-800" />
                            <ColorCard name="Foreground" hex="#fafafa" className="bg-[#fafafa] text-black border-zinc-200" />
                            <ColorCard name="Card Surface" hex="#18181b" className="bg-[#18181b] border-zinc-800" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <ColorCard name="Primary (Indigo)" hex="#6366f1" className="bg-[#6366f1] text-white border-indigo-500" />
                            <ColorCard name="Muted/Secondary" hex="#27272a" className="bg-[#27272a] border-zinc-700" />
                            <ColorCard name="Destructive" hex="#ef4444" className="bg-[#ef4444] text-white border-red-500" />
                        </div>
                    </TabsContent>

                    <TabsContent value="typography" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Card className="glass-card">
                            <CardHeader>
                                <CardTitle>Font Styles</CardTitle>
                                <CardDescription>Showcasing Inter (Sans) and Outfit (Display)</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-8">
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground font-mono">Display • Outfit • Font-Bold • Tracking-Tight</p>
                                    <h1 className="text-5xl font-display font-bold tracking-tight text-white">The Quick Brown Fox</h1>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground font-mono">Heading 2 • Outfit • Font-Semibold</p>
                                    <h2 className="text-3xl font-display font-semibold tracking-tight text-white">Jumps Over The Lazy Dog</h2>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground font-mono">Body • Inter • Font-Normal</p>
                                    <p className="text-base text-muted-foreground leading-relaxed max-w-2xl">
                                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="components" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid gap-6 md:grid-cols-2">
                            <Card className="glass-card">
                                <CardHeader>
                                    <CardTitle>Buttons</CardTitle>
                                    <CardDescription>Primary, Secondary, and Outline variants</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-wrap gap-4">
                                    <Button>Primary Action</Button>
                                    <Button variant="secondary">Secondary</Button>
                                    <Button variant="outline">Outline</Button>
                                    <Button variant="ghost">Ghost</Button>
                                    <Button variant="destructive">Destructive</Button>
                                </CardContent>
                            </Card>

                            <Card className="glass-card">
                                <CardHeader>
                                    <CardTitle>Badges</CardTitle>
                                    <CardDescription>Status indicators and tags</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-wrap gap-4">
                                    <Badge>Default</Badge>
                                    <Badge variant="secondary">Secondary</Badge>
                                    <Badge variant="outline">Outline</Badge>
                                    <Badge variant="destructive">Destructive</Badge>
                                </CardContent>
                            </Card>

                             <Card className="glass-card md:col-span-2">
                                <CardHeader>
                                    <CardTitle>Form Elements</CardTitle>
                                    <CardDescription>Input fields and controls</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 max-w-md">
                                    <div className="grid w-full items-center gap-1.5">
                                        <Label htmlFor="email">Email</Label>
                                        <Input type="email" id="email" placeholder="Email" />
                                    </div>
                                    <div className="grid w-full items-center gap-1.5">
                                        <Label htmlFor="username">Username</Label>
                                        <Input type="text" id="username" placeholder="Username" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="layout" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                         <div className="grid gap-6 md:grid-cols-3">
                            <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-md">
                                <CardHeader>
                                    <CardTitle>Glass Card 1</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">Standard glassmorphism card used throughout the app.</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-zinc-950 border-zinc-800">
                                <CardHeader>
                                    <CardTitle>Opaque Card 2</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">A deeper, opaque card variant for contrast.</p>
                                </CardContent>
                            </Card>
                            <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
                                <CardHeader>
                                    <CardTitle className="text-indigo-400">Featured Card 3</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground">Highlighted content area with gradient background.</p>
                                </CardContent>
                            </Card>
                         </div>
                    </TabsContent>

                </Tabs>
            </div>
        </div>
    );
}

function ColorCard({ name, hex, className }: { name: string, hex: string, className?: string }) {
    return (
        <div className={`p-6 rounded-xl border shadow-sm flex flex-col justify-between h-32 ${className}`}>
            <span className="font-semibold">{name}</span>
            <code className="text-xs opacity-70 uppercase">{hex}</code>
        </div>
    );
}
