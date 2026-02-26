import { useState } from 'react';
import { useCreateCheckoutSession, useCreatePayment } from '../hooks/useQueries';
import type { PublicApp } from '../backend';
import { PaymentMethod } from '../backend';
import { ExternalBlob } from '../backend';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CreditCard, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  app: PublicApp;
}

export default function PaymentModal({ isOpen, onClose, app }: PaymentModalProps) {
  const { mutate: createCheckout, isPending: isStripeProcessing } = useCreateCheckoutSession();
  const { mutate: createPayment, isPending: isManualProcessing } = useCreatePayment();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [confirmationFile, setConfirmationFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [accountNumber, setAccountNumber] = useState('');

  const handleStripePayment = () => {
    const priceInCents = Math.round(app.price * 100);

    createCheckout(
      [
        {
          productName: app.name,
          productDescription: app.description,
          priceInCents: BigInt(priceInCents),
          currency: 'PKR',
          quantity: BigInt(1),
        },
      ],
      {
        onSuccess: (session) => {
          window.location.href = session.url;
        },
      }
    );
  };

  const handleManualPayment = async () => {
    if (!confirmationFile) {
      toast.error('Please upload payment confirmation');
      return;
    }

    if (!selectedMethod) {
      toast.error('Please select a payment method');
      return;
    }

    try {
      const fileBytes = await confirmationFile.arrayBuffer();
      const blob = ExternalBlob.fromBytes(new Uint8Array(fileBytes)).withUploadProgress(
        (percentage) => {
          setUploadProgress(percentage);
        }
      );

      createPayment(
        {
          appId: app.id,
          method: selectedMethod,
          amount: app.price,
          confirmationFile: blob,
        },
        {
          onSuccess: () => {
            toast.success('Payment submitted! Waiting for admin verification.');
            onClose();
          },
        }
      );
    } catch (error) {
      toast.error('Failed to upload confirmation');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setConfirmationFile(file);
    }
  };

  const renderPaymentMethodSelection = () => (
    <div className="space-y-4">
      <div className="space-y-3">
        <button
          onClick={() => setSelectedMethod(PaymentMethod.stripe)}
          className={`w-full p-4 border-2 rounded-lg transition-all ${
            selectedMethod === PaymentMethod.stripe
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/stripe-payment-transparent.dim_120x40.png"
              alt="Stripe"
              className="h-8"
            />
            <div className="flex-1 text-left">
              <p className="font-semibold">Credit/Debit Card</p>
              <p className="text-xs text-muted-foreground">Instant payment via Stripe</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => setSelectedMethod(PaymentMethod.jazzCash)}
          className={`w-full p-4 border-2 rounded-lg transition-all ${
            selectedMethod === PaymentMethod.jazzCash
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/jazzcash-logo-transparent.dim_64x64.png"
              alt="JazzCash"
              className="h-10 w-10"
            />
            <div className="flex-1 text-left">
              <p className="font-semibold">JazzCash</p>
              <p className="text-xs text-muted-foreground">Manual transfer - requires verification</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => setSelectedMethod(PaymentMethod.easyPaisa)}
          className={`w-full p-4 border-2 rounded-lg transition-all ${
            selectedMethod === PaymentMethod.easyPaisa
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/easypaisa-logo-transparent.dim_64x64.png"
              alt="EasyPaisa"
              className="h-10 w-10"
            />
            <div className="flex-1 text-left">
              <p className="font-semibold">EasyPaisa</p>
              <p className="text-xs text-muted-foreground">Manual transfer - requires verification</p>
            </div>
          </div>
        </button>
      </div>

      {selectedMethod && (
        <Button
          onClick={() => {
            if (selectedMethod === PaymentMethod.stripe) {
              handleStripePayment();
            }
          }}
          disabled={isStripeProcessing}
          className="w-full gap-2"
        >
          {isStripeProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : selectedMethod === PaymentMethod.stripe ? (
            <>
              <CreditCard className="h-4 w-4" />
              Continue to Payment
            </>
          ) : (
            'Next'
          )}
        </Button>
      )}
    </div>
  );

  const renderManualPaymentInstructions = () => {
    if (!selectedMethod || selectedMethod === PaymentMethod.stripe) return null;

    return (
      <div className="space-y-4">
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 space-y-3">
          <h4 className="font-semibold text-sm">Payment Instructions:</h4>
          <ol className="text-sm space-y-2 list-decimal list-inside">
            <li dir="auto">
              Transfer <strong>PKR {app.price.toFixed(2)}</strong> to the account number shown below
            </li>
            <li>Take a screenshot of the payment confirmation</li>
            <li>Upload the screenshot below</li>
            <li>Wait for admin verification (usually within 24 hours)</li>
          </ol>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg">
          <Label className="text-xs text-muted-foreground">
            {selectedMethod === PaymentMethod.jazzCash ? 'JazzCash' : 'EasyPaisa'} Account Number
          </Label>
          <p className="text-2xl font-bold mt-1 font-mono">{accountNumber || 'Loading...'}</p>
          <p className="text-sm text-muted-foreground mt-2">
            Amount: <span className="font-semibold">PKR {app.price.toFixed(2)}</span>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmation">Upload Payment Confirmation</Label>
          <div className="flex gap-2">
            <Input
              id="confirmation"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isManualProcessing}
              className="flex-1"
            />
          </div>
          {confirmationFile && (
            <p className="text-xs text-muted-foreground">
              Selected: {confirmationFile.name} ({(confirmationFile.size / 1024).toFixed(1)} KB)
            </p>
          )}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSelectedMethod(null)}
            className="flex-1"
            disabled={isManualProcessing}
          >
            Back
          </Button>
          <Button
            onClick={handleManualPayment}
            disabled={isManualProcessing || !confirmationFile}
            className="flex-1 gap-2"
          >
            {isManualProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Submit Payment
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  // Fetch account number when manual method is selected
  useState(() => {
    if (selectedMethod === PaymentMethod.jazzCash || selectedMethod === PaymentMethod.easyPaisa) {
      fetch(`/api/payment-instructions/${selectedMethod}`)
        .then((res) => res.text())
        .then((text) => {
          const match = text.match(/Number: (.+)/);
          if (match) setAccountNumber(match[1]);
        })
        .catch(() => setAccountNumber('Not configured'));
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            {selectedMethod && selectedMethod !== PaymentMethod.stripe
              ? 'Complete Payment'
              : 'Select Payment Method'}
          </DialogTitle>
          <DialogDescription>
            {selectedMethod && selectedMethod !== PaymentMethod.stripe
              ? 'Follow the instructions below to complete your payment'
              : 'Choose how you would like to pay for this app'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-start gap-4 pb-4 border-b">
            <img
              src={app.image.getDirectURL()}
              alt={app.name}
              className="h-16 w-16 rounded-lg object-cover border"
            />
            <div className="flex-1">
              <h3 className="font-semibold line-clamp-2 text-sm" dir="auto">
                {app.name}
              </h3>
              <p className="text-lg font-bold text-primary mt-1">PKR {app.price.toFixed(2)}</p>
            </div>
          </div>

          {!selectedMethod || selectedMethod === PaymentMethod.stripe
            ? renderPaymentMethodSelection()
            : renderManualPaymentInstructions()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
