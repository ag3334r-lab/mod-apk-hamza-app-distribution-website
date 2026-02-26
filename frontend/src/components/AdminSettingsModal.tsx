import { useState, useEffect } from 'react';
import { useGetAdminPaymentSettings, useSetAdminPaymentSettings } from '../hooks/useQueries';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Settings } from 'lucide-react';

interface AdminSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSettingsModal({ isOpen, onClose }: AdminSettingsModalProps) {
  const { data: settings, isLoading } = useGetAdminPaymentSettings();
  const { mutate: saveSettings, isPending } = useSetAdminPaymentSettings();

  const [jazzCashNumber, setJazzCashNumber] = useState('');
  const [easyPaisaNumber, setEasyPaisaNumber] = useState('');

  useEffect(() => {
    if (settings) {
      setJazzCashNumber(settings.jazzCashNumber);
      setEasyPaisaNumber(settings.easyPaisaNumber);
    }
  }, [settings]);

  const handleSave = () => {
    saveSettings(
      {
        jazzCashNumber,
        easyPaisaNumber,
      },
      {
        onSuccess: () => {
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
            <Settings className="h-5 w-5" />
            Admin Payment Settings
          </DialogTitle>
          <DialogDescription>
            Configure your JazzCash and EasyPaisa account numbers for receiving payments.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="jazzCash">
                JazzCash Account Number
                <span className="text-xs text-muted-foreground ml-2">(e.g., 03001234567)</span>
              </Label>
              <Input
                id="jazzCash"
                type="text"
                placeholder="Enter JazzCash number"
                value={jazzCashNumber}
                onChange={(e) => setJazzCashNumber(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="easyPaisa">
                EasyPaisa Account Number
                <span className="text-xs text-muted-foreground ml-2">(e.g., 03001234567)</span>
              </Label>
              <Input
                id="easyPaisa"
                type="text"
                placeholder="Enter EasyPaisa number"
                value={easyPaisaNumber}
                onChange={(e) => setEasyPaisaNumber(e.target.value)}
                disabled={isPending}
              />
            </div>

            <div className="bg-muted/50 p-3 rounded-lg text-sm text-muted-foreground">
              <p className="font-medium mb-1">Note:</p>
              <p>
                These account numbers will be displayed to users when they select JazzCash or
                EasyPaisa as payment methods. Make sure they are correct.
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isPending || isLoading} className="flex-1 gap-2">
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Settings'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
