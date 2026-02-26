import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';

export default function PaymentFailure() {
  const navigate = useNavigate();

  return (
    <div className="global-background">
      <div className="global-overlay" />
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="max-w-md w-full text-center space-y-6 bg-card/90 backdrop-blur-md p-8 rounded-lg shadow-2xl">
          <div className="flex justify-center">
            <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-6">
              <XCircle className="h-16 w-16 text-red-600 dark:text-red-400" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Payment Failed</h1>
            <p className="text-foreground/80" dir="auto">
              ادائیگی ناکام رہی - Your payment was not completed
            </p>
          </div>

          <div className="bg-muted/60 backdrop-blur-sm rounded-lg p-4 space-y-2">
            <p className="text-sm text-foreground/90">
              Your payment was cancelled or failed to process. No charges were made to your account.
            </p>
            <p className="text-xs text-foreground/70" dir="auto">
              کوئی رقم نہیں کاٹی گئی
            </p>
          </div>

          <div className="space-y-2">
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              Return to Home
            </Button>
            <Button onClick={() => navigate({ to: '/' })} variant="outline" className="w-full">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
