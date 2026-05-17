import { useState, useCallback, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { STATE_COLORS } from '@/types/telemetry';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Download, Maximize2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type ChartType = 'altitude' | 'velocity' | 'acceleration' | 'gyroscope';

interface ValueDisplayProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

function ValueDisplay({ label, value, unit, color }: ValueDisplayProps) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className="text-muted-foreground">{label}:</span>
      <span className="font-mono font-semibold" style={{ color: color || 'hsl(var(--foreground))' }}>
        {value}
      </span>
      {unit && <span className="text-muted-foreground text-[10px]">{unit}</span>}
    </div>
  );
}

export function TelemetryCharts() {
  const { history, currentPacket } = useTelemetryStore();
  const [timeRange, setTimeRange] = useState(30);
  const [maximizedChart, setMaximizedChart] = useState<ChartType | null>(null);

  const chartData = useMemo(() => {
    if (history.length === 0) return [];
    
    const now = history[history.length - 1]?.timestamp_ms || Date.now();
    const cutoff = now - timeRange * 1000;
    
    return history
      .filter(p => p.timestamp_ms >= cutoff)
      .map(p => ({
        time: ((p.timestamp_ms - cutoff) / 1000).toFixed(1),
        timestamp_ms: p.timestamp_ms,
        alt_baro: p.alt_baro,
        velocity: p.velocity,
        accel_x_g: p.accel_x_g,
        accel_y_g: p.accel_y_g,
        accel_z_g: p.accel_z_g,
        gyro_x_dps: p.gyro_x_dps,
        gyro_y_dps: p.gyro_y_dps,
        gyro_z_dps: p.gyro_z_dps,
      }));
  }, [history, timeRange]);

  const handleExportCSV = useCallback(() => {
    if (history.length === 0) return;
    
    const headers = [
      'Timestamp',
      'Altitude (m)',
      'Velocity (m/s)',
      'Accel X (g)',
      'Accel Y (g)',
      'Accel Z (g)',
      'Gyro X (°/s)',
      'Gyro Y (°/s)',
      'Gyro Z (°/s)',
      'Battery (V)',
      'State',
      'GPS Lat',
      'GPS Lon',
      'GPS Alt',
      'Pitch (°)',
      'Yaw (°)',
      'Roll (°)',
    ].join(',');

    const rows = history.map(p => [
      p.timestamp_human,
      p.alt_baro.toFixed(2),
      p.velocity.toFixed(2),
      p.accel_x_g.toFixed(3),
      p.accel_y_g.toFixed(3),
      p.accel_z_g.toFixed(3),
      p.gyro_x_dps.toFixed(2),
      p.gyro_y_dps.toFixed(2),
      p.gyro_z_dps.toFixed(2),
      p.battery_v.toFixed(3),
      p.state_text,
      p.gps_lat.toFixed(6),
      p.gps_lon.toFixed(6),
      p.gps_alt.toFixed(1),
      p.pitch_deg.toFixed(2),
      p.yaw_deg.toFixed(2),
      p.roll_deg.toFixed(2),
    ].join(','));

    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `telemetry_${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [history]);

  const stateColor = currentPacket ? STATE_COLORS[currentPacket.state] || '#6b7280' : '#6b7280';

  const renderChart = (type: ChartType, isFullscreen = false) => {
    const chartConfig = {
      altitude: {
        title: 'Altitude (m)',
        color: 'hsl(var(--telemetry-altitude))',
        dotColor: 'bg-telemetry-altitude',
        dataKey: 'alt_baro',
        domain: [0, 'auto'] as [number, 'auto'],
      },
      velocity: {
        title: 'Velocity (m/s)',
        color: 'hsl(var(--telemetry-velocity))',
        dotColor: 'bg-telemetry-velocity',
        dataKey: 'velocity',
        domain: undefined,
      },
      acceleration: {
        title: 'Acceleration (g)',
        color: null,
        dotColor: null,
        dataKey: null,
        domain: undefined,
      },
      gyroscope: {
        title: 'Gyroscope (°/s)',
        color: null,
        dotColor: null,
        dataKey: null,
        domain: undefined,
      },
    };

    const config = chartConfig[type];
    const isMultiLine = type === 'acceleration' || type === 'gyroscope';

    const renderValues = () => {
      if (!currentPacket) return null;
      
      switch (type) {
        case 'altitude':
          return (
            <ValueDisplay 
              label="Alt" 
              value={currentPacket.alt_baro.toFixed(1)} 
              unit="m" 
              color="hsl(var(--telemetry-altitude))"
            />
          );
        case 'velocity':
          return (
            <ValueDisplay 
              label="Vel" 
              value={currentPacket.velocity.toFixed(1)} 
              unit="m/s" 
              color="hsl(var(--telemetry-velocity))"
            />
          );
        case 'acceleration':
          return (
            <div className="flex items-center gap-3">
              <ValueDisplay label="X" value={currentPacket.accel_x_g.toFixed(2)} unit="g" color="hsl(24, 95%, 53%)" />
              <ValueDisplay label="Y" value={currentPacket.accel_y_g.toFixed(2)} unit="g" color="hsl(45, 93%, 47%)" />
              <ValueDisplay label="Z" value={currentPacket.accel_z_g.toFixed(2)} unit="g" color="hsl(330, 81%, 60%)" />
            </div>
          );
        case 'gyroscope':
          return (
            <div className="flex items-center gap-3">
              <ValueDisplay label="X" value={currentPacket.gyro_x_dps.toFixed(1)} unit="°/s" color="hsl(187, 85%, 53%)" />
              <ValueDisplay label="Y" value={currentPacket.gyro_y_dps.toFixed(1)} unit="°/s" color="hsl(262, 83%, 58%)" />
              <ValueDisplay label="Z" value={currentPacket.gyro_z_dps.toFixed(1)} unit="°/s" color="hsl(142, 71%, 45%)" />
            </div>
          );
        default:
          return null;
      }
    };

    return (
      <div className={cn(
        "bg-background/50 rounded border border-border/50 p-2 flex flex-col min-h-0",
        isFullscreen && "fixed inset-4 z-50 bg-card"
      )}>
        <div className="flex items-center justify-between mb-1 flex-shrink-0">
          <div className="flex items-center gap-2">
            {!isMultiLine && (
              <div className={cn("w-2 h-2 rounded-full", config.dotColor)} />
            )}
            <span className="text-xs font-medium text-muted-foreground">{config.title}</span>
            {isMultiLine && (
              <div className="flex items-center gap-2 ml-2">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: type === 'acceleration' ? 'hsl(24, 95%, 53%)' : 'hsl(187, 85%, 53%)' }} />
                  <span className="text-[10px] text-muted-foreground">X</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: type === 'acceleration' ? 'hsl(45, 93%, 47%)' : 'hsl(262, 83%, 58%)' }} />
                  <span className="text-[10px] text-muted-foreground">Y</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: type === 'acceleration' ? 'hsl(330, 81%, 60%)' : 'hsl(142, 71%, 45%)' }} />
                  <span className="text-[10px] text-muted-foreground">Z</span>
                </div>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setMaximizedChart(maximizedChart === type ? null : type)}
          >
            {maximizedChart === type ? <X className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
          </Button>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={9}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                domain={config.domain}
                width={35}
                tickFormatter={(v) => v.toFixed(type === 'altitude' || type === 'velocity' ? 0 : 1)}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '11px',
                }}
              />
              {type === 'altitude' && (
                <Line type="monotone" dataKey="alt_baro" stroke={config.color!} strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
              {type === 'velocity' && (
                <Line type="monotone" dataKey="velocity" stroke={config.color!} strokeWidth={2} dot={false} isAnimationActive={false} />
              )}
              {type === 'acceleration' && (
                <>
                  <Line type="monotone" dataKey="accel_x_g" stroke="hsl(24, 95%, 53%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="accel_y_g" stroke="hsl(45, 93%, 47%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="accel_z_g" stroke="hsl(330, 81%, 60%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                </>
              )}
              {type === 'gyroscope' && (
                <>
                  <Line type="monotone" dataKey="gyro_x_dps" stroke="hsl(187, 85%, 53%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="gyro_y_dps" stroke="hsl(262, 83%, 58%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="gyro_z_dps" stroke="hsl(142, 71%, 45%)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Values below the graph */}
        <div className="pt-1 border-t border-border/30 mt-1 flex-shrink-0">
          {renderValues()}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-card rounded-lg border border-border">
      {/* Flight State - Common at top */}
      <div 
        className="flex items-center justify-center gap-3 px-4 py-2 border-b-2 flex-shrink-0"
        style={{ borderColor: stateColor }}
      >
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Flight State:</span>
        <span className="text-lg font-bold" style={{ color: stateColor }}>
          {currentPacket?.state_text || 'Waiting...'}
        </span>
        {currentPacket && (
          <div className="flex items-center gap-2 ml-4 text-xs text-muted-foreground">
            <span>Battery:</span>
            <span 
              className="font-mono font-semibold"
              style={{ color: currentPacket.battery_percent < 20 ? 'hsl(var(--destructive))' : 'hsl(142, 71%, 45%)' }}
            >
              {currentPacket.battery_v.toFixed(2)}V
            </span>
          </div>
        )}
      </div>

      {/* Chart Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setTimeRange(Math.max(10, timeRange - 10))}
            >
              <ZoomIn className="h-3 w-3" />
            </Button>
            <span className="text-xs text-muted-foreground w-10 text-center">
              {timeRange}s
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setTimeRange(Math.min(120, timeRange + 10))}
            >
              <ZoomOut className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          className="h-7"
          disabled={history.length === 0}
        >
          <Download className="h-3 w-3 mr-1" />
          Download CSV
        </Button>
      </div>

      {/* Maximized Chart Overlay */}
      {maximizedChart && (
        <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setMaximizedChart(null)} />
      )}

      {/* 4 Charts Grid */}
      <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-2 p-2 min-h-0">
        {maximizedChart ? (
          renderChart(maximizedChart, true)
        ) : (
          <>
            {renderChart('altitude')}
            {renderChart('velocity')}
            {renderChart('acceleration')}
            {renderChart('gyroscope')}
          </>
        )}
      </div>
    </div>
  );
}
