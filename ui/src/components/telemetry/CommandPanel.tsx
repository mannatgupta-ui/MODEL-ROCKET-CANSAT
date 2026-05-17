import { useState, useCallback } from 'react';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Button } from '@/components/ui/button';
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
import { AlertTriangle, Rocket, PlayCircle, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface ConfirmDialogState {
  open: boolean;
  action: 'abort' | 'parachute' | 'avl' | 'reset' | null;
}

export function CommandPanel() {
  const { alsActive, alsCompleted, startAlsTimer, cancelAlsTimer, clearData, connectionStats } = useTelemetryStore();
  const { sendCommand } = useWebSocket(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState>({ open: false, action: null });

  // Disable AVL and ABORT after countdown completes
  const buttonsDisabled = alsCompleted;

  const handleAbort = useCallback(() => {
    // Cancel the countdown if it's running
    if (alsActive) {
      cancelAlsTimer();
    }
    sendCommand({ cmd: 'abort', source: 'gui' });
    toast({
      title: 'ABORT Command Sent',
      description: alsActive ? 'Launch aborted. Countdown cancelled.' : 'Emergency abort signal transmitted.',
      variant: 'destructive',
    });
    setConfirmDialog({ open: false, action: null });
  }, [sendCommand, alsActive, cancelAlsTimer]);

  const handleParachuteDeploy = useCallback(() => {
    sendCommand({ cmd: 'deploy_parachute', source: 'gui' });
    toast({
      title: 'Parachute Deploy Command Sent',
      description: 'Parachute deployment signal transmitted.',
    });
    setConfirmDialog({ open: false, action: null });
  }, [sendCommand]);

  const handleAVLLaunch = useCallback(() => {
    sendCommand({ cmd: 'avl_launch', source: 'gui' });
    startAlsTimer();
    toast({
      title: 'AVL Launch Initiated',
      description: 'Countdown started: 2 minutes.',
    });
    setConfirmDialog({ open: false, action: null });
  }, [sendCommand, startAlsTimer]);

  const handleReset = useCallback(() => {
    clearData();
    toast({
      title: 'Data Cleared',
      description: 'All telemetry history has been reset.',
    });
    setConfirmDialog({ open: false, action: null });
  }, [clearData]);

  const getDialogContent = () => {
    switch (confirmDialog.action) {
      case 'abort':
        return {
          title: '⚠️ CONFIRM ABORT',
          description: 'This will send an emergency abort signal to the rocket. This action cannot be undone. Are you absolutely sure?',
          confirmText: 'ABORT NOW',
          confirmVariant: 'destructive' as const,
          onConfirm: handleAbort,
        };
      case 'parachute':
        return {
          title: 'Deploy Parachute?',
          description: 'This will send the parachute deployment command to the rocket. Continue?',
          confirmText: 'Deploy Parachute',
          confirmVariant: 'default' as const,
          onConfirm: handleParachuteDeploy,
        };
      case 'avl':
        return {
          title: 'Start ALS Launch Sequence?',
          description: 'This will initiate the launch sequence and start a 2-minute countdown displayed in the top panel. The interface will remain fully usable during countdown. Continue?',
          confirmText: 'Start Countdown',
          confirmVariant: 'default' as const,
          onConfirm: handleAVLLaunch,
        };
      case 'reset':
        return {
          title: 'Clear All Data?',
          description: 'This will clear all telemetry history and charts. This cannot be undone.',
          confirmText: 'Clear Data',
          confirmVariant: 'default' as const,
          onConfirm: handleReset,
        };
      default:
        return null;
    }
  };

  const dialogContent = getDialogContent();

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-2">
          Commands
        </h2>

        {/* AVL (Launch) Button */}
        <Button
          variant="default"
          size="default"
          onClick={() => setConfirmDialog({ open: true, action: 'avl' })}
          disabled={alsActive || buttonsDisabled}
          className={cn(
            "min-w-[100px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold",
            (alsActive || buttonsDisabled) && "opacity-50 cursor-not-allowed"
          )}
        >
          <PlayCircle className="h-4 w-4 mr-2" />
          {buttonsDisabled ? 'Launch Complete' : alsActive ? 'Countdown Active' : 'ALS'}
        </Button>

        {/* Parachute Button */}
        <Button
          variant="default"
          size="default"
          onClick={() => setConfirmDialog({ open: true, action: 'parachute' })}
          className="min-w-[110px] bg-primary hover:bg-primary/90"
        >
          <Rocket className="h-4 w-4 mr-2" />
          Parachute
        </Button>

        {/* ABORT Button */}
        <Button
          variant="destructive"
          size="default"
          onClick={() => setConfirmDialog({ open: true, action: 'abort' })}
          disabled={buttonsDisabled}
          className={cn(
            "bg-red-600 hover:bg-red-700 text-white font-bold min-w-[100px]",
            buttonsDisabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <AlertTriangle className="h-4 w-4 mr-2" />
          ABORT
        </Button>

        {/* Reset Button */}
        <Button
          variant="outline"
          size="default"
          onClick={() => setConfirmDialog({ open: true, action: 'reset' })}
          className="min-w-[100px]"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset Data
        </Button>

        {/* Connection indicator */}
        <div className="ml-auto text-xs text-muted-foreground">
          {connectionStats.connected ? 'WS Connected' : 'Simulated Mode'}
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, action: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogContent?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogContent?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={dialogContent?.onConfirm}
              className={cn(
                dialogContent?.confirmVariant === 'destructive' && "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              )}
            >
              {dialogContent?.confirmText}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}