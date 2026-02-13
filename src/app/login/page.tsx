'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Lock, ArrowRight, Loader2, User } from 'lucide-react';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, password }),
            });

            if (res.ok) {
                // Use router.push and refresh for faster client-side navigation
                router.push('/');
                router.refresh();
            } else {
                setError('Incorrect password');
                setLoading(false);
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#09090b] relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl mix-blend-screen animate-pulse" style={{ animationDuration: '4s' }} />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl mix-blend-screen animate-pulse" style={{ animationDuration: '7s' }} />
            </div>

            <Card className="w-full max-w-md glass-card relative z-10 border-white/5 shadow-2xl backdrop-blur-xl">
                <CardHeader className="text-center space-y-2 pb-6">
                    <div className="mx-auto mb-4">
                        <img
                            src="/Indronovation%20Logo%202.png"
                            alt="Indronovation"
                            className="h-16 w-auto mx-auto object-contain drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                        />
                    </div>
                    {/* <div className="mx-auto w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-2 border border-indigo-500/20 shadow-inner">
                        <Lock className="w-5 h-5 text-indigo-400" />
                    </div> */}
                    <CardTitle className="text-2xl font-display font-bold tracking-tight text-white">
                        Welcome Back
                    </CardTitle>
                    <CardDescription className="text-zinc-400">
                        Enter your name and access key to continue.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">
                                Your Name
                            </Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <Input
                                    id="name"
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-indigo-500/50 focus:ring-indigo-500/20 transition-all h-11 pl-10"
                                    required
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-xs font-medium text-zinc-500 uppercase tracking-wider ml-1">
                                Password
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 focus:border-indigo-500/50 focus:ring-indigo-500/20 transition-all h-11 pl-10"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white h-11 transition-all shadow-lg shadow-indigo-500/20"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    Access System
                                    <ArrowRight className="w-4 h-4 ml-2 opacity-50" />
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <p className="fixed bottom-8 text-xs text-zinc-600 font-mono z-10">
                SECURE INFRASTRUCTURE • PROPOSAL AUTOMATION
            </p>
        </div>
    );
}
