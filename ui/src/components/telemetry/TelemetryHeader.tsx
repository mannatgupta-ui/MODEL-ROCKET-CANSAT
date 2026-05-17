import { useEffect, useState } from 'react';
import { Wifi, WifiOff, Activity, Battery, Zap, Timer, Moon, Sun } from 'lucide-react';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { useWebSocket } from '@/hooks/useWebSocket';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

export function TelemetryHeader() {
  const { connectionStats, currentPacket, alsActive, alsTimer, tickAlsTimer, completeAlsTimer } = useTelemetryStore();
  const { sendCommand } = useWebSocket(false);
  const { connected, latency, packetRate } = connectionStats;
  const [isDarkMode, setIsDarkMode] = useState(true);

  const batteryV = currentPacket?.battery_v ?? 0;
  const batteryPercent = currentPacket?.battery_percent ?? 0;
  const batteryLow = batteryPercent < 20;

  // Toggle theme
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('light-mode', !isDarkMode);
  };

  // AVL Timer tick - countdown in header only
  useEffect(() => {
    if (!alsActive || alsTimer === null) return;

    const interval = setInterval(() => {
      tickAlsTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [alsActive, alsTimer, tickAlsTimer]);

  // AVL Timer completion
  useEffect(() => {
    if (alsActive && alsTimer === 0) {
      sendCommand({ cmd: 'avl_complete', source: 'gui' });
      toast({
        title: 'AVL Complete',
        description: 'Launch countdown completed.',
      });
      completeAlsTimer();
    }
  }, [alsActive, alsTimer, sendCommand, completeAlsTimer]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `T-${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <header className="bg-card border-b border-border px-4 py-2">
      <div className="flex items-center justify-between">
        {/* Left side - Title */}
        <div className="flex items-center gap-4 flex-1">
          <h1 className="text-lg font-bold text-foreground tracking-tight">
            <span className="text-primary">ROCKET</span> TELEMETRY
          </h1>
          <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded">
            Ground Station v1.0
          </span>
        </div>

        {/* Center - AVL Countdown */}
        <div className="flex-1 flex justify-center">
          {alsActive && alsTimer !== null && (
            <div className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-lg border animate-pulse",
              alsTimer <= 30 ? "bg-destructive/20 border-destructive/50" : "bg-primary/20 border-primary/50"
            )}>
              <Timer className={cn(
                "h-5 w-5",
                alsTimer <= 30 ? "text-destructive" : "text-primary"
              )} />
              <span className={cn(
                "text-lg font-mono font-bold",
                alsTimer <= 30 ? "text-destructive" : "text-primary"
              )}>
                {formatTimer(alsTimer)}
              </span>
            </div>
          )}
        </div>

        {/* Right side - Status indicators */}
        <div className="flex items-center gap-3 flex-1 justify-end">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-8 w-8"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {/* Connection Status */}
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded",
            connected ? "bg-emerald-500/20" : "bg-destructive/20"
          )}>
            {connected ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-destructive" />
            )}
            <span className={cn(
              "text-xs font-medium",
              connected ? "text-emerald-500" : "text-destructive"
            )}>
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {/* Packet Rate */}
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Activity className="h-3.5 w-3.5" />
            <span className="text-xs font-mono">
              {packetRate.toFixed(1)} Hz
            </span>
          </div>

          {/* Latency */}
          <div className="flex items-center gap-1 text-muted-foreground">
            <span className="text-[10px] text-muted-foreground">LAT</span>
            <span className="text-xs font-mono">
              {latency.toFixed(0)}ms
            </span>
          </div>

          {/* Battery Indicator */}
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded border",
            batteryLow ? "bg-destructive/20 border-destructive/50" : "bg-emerald-500/10 border-emerald-500/30"
          )}>
            <div className="relative">
              <Battery className={cn(
                "h-4 w-4",
                batteryLow ? "text-destructive" : "text-emerald-500"
              )} />
              {batteryLow && (
                <Zap className="h-2.5 w-2.5 text-destructive absolute -top-0.5 -right-0.5 animate-pulse" />
              )}
            </div>
            <div className="flex flex-col">
              <span className={cn(
                "text-xs font-mono font-bold leading-none",
                batteryLow ? "text-destructive" : "text-emerald-500"
              )}>
                {batteryV.toFixed(2)}V
              </span>
              <span className={cn(
                "text-[9px] font-mono leading-none",
                batteryLow ? "text-destructive/70" : "text-emerald-500/70"
              )}>
                {batteryPercent.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
