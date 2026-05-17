import { useCallback, useRef, useEffect, useState } from 'react';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { ProcessedTelemetry } from '@/types/telemetry';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Upload, Play, Pause, SkipBack, SkipForward, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function ReplayController() {
  const { 
    isReplayMode, 
    replayData, 
    replayIndex, 
    loadReplayData, 
    setReplayIndex, 
    exitReplayMode,
    addPacket,
    isPaused,
    togglePause 
  } = useTelemetryStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const lines = content.trim().split('\n');
        const headers = lines[0].split(',');
        
        const data: ProcessedTelemetry[] = lines.slice(1).map((line, idx) => {
          const values = line.split(',');
          const row: Record<string, string | number> = {};
          headers.forEach((h, i) => row[h.trim()] = values[i]?.trim());
          
          // Parse CSV back to ProcessedTelemetry
          return {
            header: 42341,
            packet_id: idx,
            timestamp_ms: Date.now() + idx * 50,
            alt_baro: parseFloat(row['Altitude (m)'] as string) || 0,
            velocity: parseFloat(row['Velocity (m/s)'] as string) || 0,
            accel_x: 0,
            accel_y: 0,
            accel_z: 980,
            accel_x_g: parseFloat(row['Accel X (g)'] as string) || 0,
            accel_y_g: parseFloat(row['Accel Y (g)'] as string) || 0,
            accel_z_g: parseFloat(row['Accel Z (g)'] as string) || 0,
            gyro_x: 0,
            gyro_y: 0,
            gyro_z: 0,
            gyro_x_dps: 0,
            gyro_y_dps: 0,
            gyro_z_dps: 0,
            battery_mv: parseFloat(row['Battery (V)'] as string) * 1000 || 3700,
            battery_v: parseFloat(row['Battery (V)'] as string) || 3.7,
            battery_percent: 50,
            state: 0,
            state_text: row['State'] as string || 'UNKNOWN',
            gps_lat: 0,
            gps_lon: 0,
            gps_alt: 0,
            pitch: 0,
            yaw: 0,
            roll: 0,
            pitch_deg: 0,
            yaw_deg: 0,
            roll_deg: 0,
            crc16: 0,
            timestamp_human: row['Time (s)'] as string || '00:00:00.000',
          };
        });

        loadReplayData(data);
        toast({
          title: 'Replay Data Loaded',
          description: `Loaded ${data.length} telemetry packets.`,
        });
      } catch (error) {
        toast({
          title: 'Failed to Load CSV',
          description: 'Invalid CSV format.',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [loadReplayData]);

  const startPlayback = useCallback(() => {
    if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    
    setIsPlaying(true);
    const interval = 50 / playbackSpeed; // Base interval at 20Hz
    
    playIntervalRef.current = setInterval(() => {
      const state = useTelemetryStore.getState();
      if (state.replayIndex < state.replayData.length - 1) {
        const nextPacket = state.replayData[state.replayIndex + 1];
        state.setReplayIndex(state.replayIndex + 1);
        // Also add to history for charts
        useTelemetryStore.getState().addPacket(nextPacket);
      } else {
        // End of replay
        if (playIntervalRef.current) clearInterval(playIntervalRef.current);
        setIsPlaying(false);
      }
    }, interval);
  }, [playbackSpeed]);

  const stopPlayback = useCallback(() => {
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  }, [isPlaying, startPlayback, stopPlayback]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, []);

  // Handle speed change while playing
  useEffect(() => {
    if (isPlaying) {
      stopPlayback();
      startPlayback();
    }
  }, [playbackSpeed]);

  if (!isReplayMode) {
    return (
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="hidden"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4 mr-2" />
          Load Replay CSV
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Replay Mode
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            stopPlayback();
            exitReplayMode();
          }}
        >
          <X className="h-4 w-4 mr-1" />
          Exit Replay
        </Button>
      </div>

      <div className="space-y-4">
        {/* Timeline Slider */}
        <div className="space-y-2">
          <Slider
            value={[replayIndex]}
            min={0}
            max={replayData.length - 1}
            step={1}
            onValueChange={([value]) => {
              setReplayIndex(value);
            }}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Packet {replayIndex + 1}</span>
            <span>of {replayData.length}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setReplayIndex(Math.max(0, replayIndex - 10))}
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          
          <Button
            variant="default"
            size="icon"
            onClick={handlePlayPause}
            className="h-10 w-10"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => setReplayIndex(Math.min(replayData.length - 1, replayIndex + 10))}
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Playback Speed */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Speed:</span>
          <div className="flex gap-1">
            {[0.5, 1, 2, 5].map((speed) => (
              <Button
                key={speed}
                variant={playbackSpeed === speed ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPlaybackSpeed(speed)}
                className="h-7 px-2 text-xs"
              >
                {speed}x
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
