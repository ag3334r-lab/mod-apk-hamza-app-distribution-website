import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AccessDeniedScreenProps {
  onRetry?: () => void;
}

export default function AccessDeniedScreen({ onRetry }: AccessDeniedScreenProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="text-center">
        <ShieldAlert className="mx-auto h-16 w-16 text-destructive" />
        <h2 className="mt-4 text-2xl font-bold text-foreground">Access Denied</h2>
        <p className="mt-2 text-muted-foreground max-w-md">
          You don't have permission to access this resource. Please contact the administrator.
        </p>
        {onRetry && (
          <Button onClick={onRetry} className="mt-6">
            Try Again
          </Button>
        )}
      </div>
    </div>
  );
}
