import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function PaymentSuccess() {
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-redirect after 5 seconds
    const timer = setTimeout(() => {
      navigate({ to: '/' });
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="global-background">
      <div className="global-overlay" />
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="max-w-md w-full text-center space-y-6 bg-card/90 backdrop-blur-md p-8 rounded-lg shadow-2xl">
          <div className="flex justify-center">
            <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-6">
              <CheckCircle className="h-16 w-16 text-green-600 dark:text-green-400" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Payment Successful!</h1>
            <p className="text-foreground/80" dir="auto">
              آپ کی ادائیگی کامیاب رہی - Your payment was successful
            </p>
          </div>

          <div className="bg-muted/60 backdrop-blur-sm rounded-lg p-4 space-y-2">
            <p className="text-sm text-foreground/90">
              Your app download will begin shortly. Check your downloads folder.
            </p>
            <p className="text-xs text-foreground/70" dir="auto">
              آپ کی ایپ ڈاؤن لوڈ ہو رہی ہے
            </p>
          </div>

          <div className="space-y-2">
            <Button onClick={() => navigate({ to: '/' })} className="w-full">
              Return to Home
            </Button>
            <p className="text-xs text-foreground/60">
              Redirecting automatically in 5 seconds...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
