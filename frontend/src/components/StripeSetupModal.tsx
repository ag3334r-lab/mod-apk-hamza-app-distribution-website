import { useState } from 'react';
import { useSetStripeConfiguration } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';

interface StripeSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StripeSetupModal({ isOpen, onClose }: StripeSetupModalProps) {
  const [secretKey, setSecretKey] = useState('');
  const [allowedCountries, setAllowedCountries] = useState('PK');

  const { mutate: setStripeConfig, isPending } = useSetStripeConfiguration();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const countries = allowedCountries
      .split(',')
      .map((c) => c.trim().toUpperCase())
      .filter((c) => c.length === 2);

    setStripeConfig(
      {
        secretKey: secretKey.trim(),
        allowedCountries: countries,
      },
      {
        onSuccess: () => {
          setSecretKey('');
          setAllowedCountries('PK');
          onClose();
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Configure Stripe Payment
          </DialogTitle>
          <DialogDescription>
            Set up Stripe to enable payments in PKR. You'll need your Stripe secret key.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="secretKey">Stripe Secret Key</Label>
            <Input
              id="secretKey"
              type="password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder="sk_test_..."
              required
            />
            <p className="text-xs text-muted-foreground">
              Get your secret key from the Stripe Dashboard
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="countries">Allowed Countries (comma-separated)</Label>
            <Input
              id="countries"
              value={allowedCountries}
              onChange={(e) => setAllowedCountries(e.target.value)}
              placeholder="PK, US, GB"
              required
            />
            <p className="text-xs text-muted-foreground">
              Use 2-letter country codes (e.g., PK for Pakistan)
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !secretKey} className="flex-1">
              {isPending ? 'Saving...' : 'Save Configuration'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
