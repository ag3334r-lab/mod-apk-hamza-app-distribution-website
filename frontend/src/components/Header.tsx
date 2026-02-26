import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsStripeConfigured, useGetPendingPayments, useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Upload, LogIn, LogOut, Settings, Bell, User } from 'lucide-react';
import UploadAppModal from './UploadAppModal';
import StripeSetupModal from './StripeSetupModal';
import AdminSettingsModal from './AdminSettingsModal';
import PaymentVerificationModal from './PaymentVerificationModal';
import { toast } from 'sonner';

interface HeaderProps {
  isAdmin: boolean;
}

export default function Header({ isAdmin }: HeaderProps) {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [showAdminSettingsModal, setShowAdminSettingsModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: isStripeConfigured } = useIsStripeConfigured();
  const { data: pendingPayments } = useGetPendingPayments();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';
  const pendingCount = pendingPayments?.length || 0;

  const handleAuth = async () => {
    if (isAuthenticated) {
      try {
        await clear();
        queryClient.clear();
        toast.success('Logged out successfully');
      } catch (error: any) {
        console.error('Logout error:', error);
        toast.error('Failed to logout');
      }
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        toast.error('Login failed. Please try again.');
      }
    }
  };

  const userInitials = userProfile?.name
    ? userProfile.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-6xl mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Mod APK Hamza
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <Button
                  onClick={() => setShowUploadModal(true)}
                  size="sm"
                  className="gap-2"
                  variant="default"
                >
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">Upload App</span>
                </Button>
                <Button
                  onClick={() => setShowVerificationModal(true)}
                  size="sm"
                  variant="outline"
                  className="gap-2 relative"
                >
                  <Bell className="h-4 w-4" />
                  {pendingCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                    >
                      {pendingCount}
                    </Badge>
                  )}
                  <span className="hidden sm:inline">Verify</span>
                </Button>
                <Button
                  onClick={() => setShowAdminSettingsModal(true)}
                  size="sm"
                  variant="outline"
                  className="gap-2"
                >
                  <Settings className="h-4 w-4" />
                  <span className="hidden sm:inline">Settings</span>
                </Button>
              </>
            )}

            {/* User profile display */}
            {isAuthenticated && userProfile && (
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-primary/10 border border-primary/20">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden sm:inline text-sm font-medium text-foreground max-w-[120px] truncate">
                  {userProfile.name}
                </span>
              </div>
            )}

            {isAuthenticated && !userProfile && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-muted border border-border">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
            )}

            <Button onClick={handleAuth} disabled={disabled} size="sm" variant="outline" className="gap-2">
              {disabled ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span className="hidden sm:inline">Loading...</span>
                </>
              ) : isAuthenticated ? (
                <>
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">Login</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {showUploadModal && (
        <UploadAppModal isOpen={showUploadModal} onClose={() => setShowUploadModal(false)} />
      )}

      {showStripeModal && (
        <StripeSetupModal isOpen={showStripeModal} onClose={() => setShowStripeModal(false)} />
      )}

      {showAdminSettingsModal && (
        <AdminSettingsModal
          isOpen={showAdminSettingsModal}
          onClose={() => setShowAdminSettingsModal(false)}
        />
      )}

      {showVerificationModal && (
        <PaymentVerificationModal
          isOpen={showVerificationModal}
          onClose={() => setShowVerificationModal(false)}
        />
      )}
    </>
  );
}
