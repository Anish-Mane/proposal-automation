'use client';

import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface SubmitButtonProps extends React.ComponentProps<typeof Button> {
    text: string;
    loadingText?: string;
}

export function SubmitButton({ text, loadingText = 'Processing...', className, ...props }: SubmitButtonProps) {
    const { pending } = useFormStatus();

    return (
        <Button
            type="submit"
            disabled={pending || props.disabled}
            className={cn("relative", className)}
            {...props}
        >
            {pending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {pending ? loadingText : text}
        </Button>
    );
}
