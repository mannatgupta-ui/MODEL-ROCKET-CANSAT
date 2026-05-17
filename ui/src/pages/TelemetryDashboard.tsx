import { useState } from 'react';
import { TelemetryHeader } from '@/components/telemetry/TelemetryHeader';
import { TelemetryCharts } from '@/components/telemetry/TelemetryCharts';
import { Rocket3D } from '@/components/telemetry/Rocket3D';
import { CommandPanel } from '@/components/telemetry/CommandPanel';
import { ReplayController } from '@/components/telemetry/ReplayController';
import { useMockTelemetry } from '@/hooks/useMockTelemetry';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Settings, RefreshCw } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export default function TelemetryDashboard() {
  const [useMock, setUseMock] = useState(false);
  const { reset: resetMock } = useMockTelemetry(useMock);
  useWebSocket(!useMock);

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <TelemetryHeader />

      <div className="flex-1 flex flex-col lg:flex-row p-3 gap-3 min-h-0 overflow-hidden">
        {/* Left Column - Charts (values now integrated in charts) */}
        <div className="flex-1 flex flex-col gap-3 min-w-0 min-h-0 overflow-hidden">
          {/* 4 Charts - Simultaneous View with values below each */}
          <div className="flex-1 min-h-0">
            <TelemetryCharts />
          </div>
          
          {/* Command Panel */}
          <CommandPanel />
          
          {/* Replay Controller */}
          <ReplayController />
        </div>

        {/* Right Column - 3D Rocket */}
        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0 min-h-[300px] lg:min-h-0">
          <Rocket3D />
        </div>
      </div>

      {/* Settings Sheet */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="fixed bottom-4 right-4 h-10 w-10 rounded-full shadow-lg z-40"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Dashboard Settings</SheetTitle>
            <SheetDescription>
              Configure telemetry source and display options.
            </SheetDescription>
          </SheetHeader>
          
          <div className="space-y-6 mt-6">
            {/* Data Source */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Data Source</h3>
              <div className="flex items-center justify-between">
                <Label htmlFor="mock-mode" className="text-sm text-muted-foreground">
                  Use Mock Simulator
                </Label>
                <Switch
                  id="mock-mode"
                  checked={useMock}
                  onCheckedChange={setUseMock}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {useMock 
                  ? 'Using internal mock data generator for testing.'
                  : 'Connecting to ws://localhost:8000/ws/telemetry'}
              </p>
              
              {useMock && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetMock}
                  className="w-full"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset Flight Simulation
                </Button>
              )}
            </div>

            {/* Info */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Connection Info</h3>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>WebSocket URL: ws://localhost:8000/ws/telemetry</p>
                <p>Update Rate: 20 Hz</p>
                <p>Protocol: JSON over WebSocket</p>
              </div>
            </div>

            {/* Tips */}
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Tips</h3>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>• Click and drag to rotate the 3D rocket view</p>
                <p>• Scroll to zoom in/out on the rocket</p>
                <p>• Click fullscreen button to expand rocket view</p>
                <p>• Use Download CSV to export telemetry data</p>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}