import { useState } from 'react';
import { type PublicApp } from '../backend';
import { useDeleteApp, useGetUserPayments } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Download, Edit, Trash2, Calendar, CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';
import EditAppModal from './EditAppModal';
import PaymentModal from './PaymentModal';
import { PaymentStatus } from '../backend';

interface AppCardProps {
  app: PublicApp;
  isAdmin: boolean;
}

export default function AppCard({ app, isAdmin }: AppCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { mutate: deleteApp, isPending: isDeleting } = useDeleteApp();
  const { identity } = useInternetIdentity();
  
  const userPrincipal = identity?.getPrincipal();
  const { data: userPayments } = useGetUserPayments(userPrincipal);

  const handleBuyAndDownload = () => {
    if (!identity) {
      return;
    }

    // Check if user has approved payment for this app
    const approvedPayment = userPayments?.find(
      (p) => p.appId === app.id && p.status === PaymentStatus.approved
    );

    if (approvedPayment) {
      // Download the app
      const link = document.createElement('a');
      link.href = app.apkFile.getDirectURL();
      link.download = `${app.name}.apk`;
      link.click();
    } else {
      setShowPaymentModal(true);
    }
  };

  const handleDelete = () => {
    deleteApp(app.id, {
      onSuccess: () => {
        setShowDeleteDialog(false);
      },
    });
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Check payment status for this app
  const appPayment = userPayments?.find((p) => p.appId === app.id);
  const isPending = appPayment?.status === PaymentStatus.pending;
  const isApproved = appPayment?.status === PaymentStatus.approved;
  const isRejected = appPayment?.status === PaymentStatus.rejected;

  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div className="aspect-square relative overflow-hidden bg-muted">
          <img
            src={app.image.getDirectURL()}
            alt={app.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          {isApproved && (
            <Badge className="absolute top-2 right-2 gap-1 bg-green-600">
              <CheckCircle className="h-3 w-3" />
              Purchased
            </Badge>
          )}
          {isPending && (
            <Badge className="absolute top-2 right-2 gap-1 bg-yellow-600">
              <Clock className="h-3 w-3" />
              Pending
            </Badge>
          )}
          {isRejected && (
            <Badge className="absolute top-2 right-2 gap-1 bg-red-600">
              <XCircle className="h-3 w-3" />
              Rejected
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg line-clamp-1 mb-2" dir="auto">
            {app.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3" dir="auto">
            {app.description}
          </p>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(app.uploadDate)}</span>
            </div>
            <div className="text-lg font-bold text-primary">PKR {app.price.toFixed(2)}</div>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex gap-2">
          {isAdmin ? (
            <>
              <Button onClick={handleBuyAndDownload} className="flex-1 gap-2" size="sm">
                {isApproved ? (
                  <>
                    <Download className="h-4 w-4" />
                    Download
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Buy & Download
                  </>
                )}
              </Button>
              <Button
                onClick={() => setShowEditModal(true)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                onClick={() => setShowDeleteDialog(true)}
                variant="destructive"
                size="sm"
                className="gap-2"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button
              onClick={handleBuyAndDownload}
              className="flex-1 gap-2"
              size="sm"
              disabled={isPending}
            >
              {isApproved ? (
                <>
                  <Download className="h-4 w-4" />
                  Download
                </>
              ) : isPending ? (
                <>
                  <Clock className="h-4 w-4" />
                  Pending Verification
                </>
              ) : isRejected ? (
                <>
                  <XCircle className="h-4 w-4" />
                  Payment Rejected - Try Again
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Buy & Download
                </>
              )}
            </Button>
          )}
        </CardFooter>
      </Card>

      {showEditModal && (
        <EditAppModal isOpen={showEditModal} onClose={() => setShowEditModal(false)} app={app} />
      )}

      {showPaymentModal && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          app={app}
        />
      )}

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete App</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{app.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
