import { useState } from 'react';
import { useGetPendingPayments, useUpdatePayment, useGetAllApps } from '../hooks/useQueries';
import { PaymentStatus, PaymentMethod, type Payment } from '../backend';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle, XCircle, Loader2, Clock, Eye } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PaymentVerificationModal({
  isOpen,
  onClose,
}: PaymentVerificationModalProps) {
  const { data: pendingPayments, isLoading } = useGetPendingPayments();
  const { data: apps } = useGetAllApps();
  const { mutate: updatePayment, isPending } = useUpdatePayment();
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const handleApprove = (paymentId: string) => {
    updatePayment(
      { paymentId, status: PaymentStatus.approved },
      {
        onSuccess: () => {
          toast.success('Payment approved');
          setSelectedPayment(null);
        },
      }
    );
  };

  const handleReject = (paymentId: string) => {
    updatePayment(
      { paymentId, status: PaymentStatus.rejected },
      {
        onSuccess: () => {
          toast.error('Payment rejected');
          setSelectedPayment(null);
        },
      }
    );
  };

  const getAppName = (appId: string) => {
    const app = apps?.find((a) => a.id === appId);
    return app?.name || 'Unknown App';
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMethodLabel = (method: PaymentMethod) => {
    if (method === PaymentMethod.jazzCash) return 'JazzCash';
    if (method === PaymentMethod.easyPaisa) return 'EasyPaisa';
    if (method === PaymentMethod.stripe) return 'Stripe';
    return 'Unknown';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Payment Verifications
          </DialogTitle>
          <DialogDescription>
            Review and approve or reject payment confirmations from users.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !pendingPayments || pendingPayments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No pending payments to verify</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-3 pr-4">
              {pendingPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold" dir="auto">
                        {getAppName(payment.appId)}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        User: {payment.user.toString().slice(0, 20)}...
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Submitted: {formatDate(payment.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">PKR {payment.amount.toFixed(2)}</p>
                      <Badge variant="outline" className="mt-1">
                        {getMethodLabel(payment.method)}
                      </Badge>
                    </div>
                  </div>

                  {payment.confirmationFile && (
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2"
                        onClick={() => setSelectedPayment(payment)}
                      >
                        <Eye className="h-4 w-4" />
                        View Payment Confirmation
                      </Button>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleReject(payment.id)}
                      disabled={isPending}
                      variant="destructive"
                      size="sm"
                      className="flex-1 gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => handleApprove(payment.id)}
                      disabled={isPending}
                      size="sm"
                      className="flex-1 gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {selectedPayment?.confirmationFile && (
          <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
            <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle>Payment Confirmation</DialogTitle>
                <DialogDescription>
                  Review the payment confirmation uploaded by the user
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-[70vh] overflow-auto">
                <img
                  src={selectedPayment.confirmationFile.getDirectURL()}
                  alt="Payment Confirmation"
                  className="w-full rounded-lg"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    handleReject(selectedPayment.id);
                  }}
                  disabled={isPending}
                  variant="destructive"
                  className="flex-1 gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
                <Button
                  onClick={() => {
                    handleApprove(selectedPayment.id);
                  }}
                  disabled={isPending}
                  className="flex-1 gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Approve
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}
