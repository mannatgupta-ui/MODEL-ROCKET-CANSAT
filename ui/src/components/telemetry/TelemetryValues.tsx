import { useTelemetryStore } from '@/stores/telemetryStore';
import { STATE_COLORS } from '@/types/telemetry';
import { cn } from '@/lib/utils';

interface ValueTileProps {
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
}

function ValueTile({ label, value, unit, color }: ValueTileProps) {
  return (
    <div className="bg-card rounded border border-border p-2 flex flex-col">
      <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-0.5">
        {label}
      </span>
      <div className="flex items-baseline gap-1">
        <span 
          className="text-sm font-mono font-bold"
          style={{ color: color || 'hsl(var(--foreground))' }}
        >
          {value}
        </span>
        {unit && (
          <span className="text-[10px] text-muted-foreground">{unit}</span>
        )}
      </div>
    </div>
  );
}

export function TelemetryValues() {
  const { currentPacket } = useTelemetryStore();

  if (!currentPacket) {
    return (
      <div className="bg-card rounded-lg border border-border p-4 text-center text-muted-foreground text-sm">
        Waiting for telemetry data...
      </div>
    );
  }

  const stateColor = STATE_COLORS[currentPacket.state] || '#6b7280';

  return (
    <div className="bg-card rounded-lg border border-border p-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2">
        {/* Flight State */}
        <div 
          className="bg-card rounded border-2 p-2 flex flex-col col-span-2"
          style={{ borderColor: stateColor }}
        >
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-0.5">
            Flight State
          </span>
          <span 
            className="text-lg font-bold"
            style={{ color: stateColor }}
          >
            {currentPacket.state_text}
          </span>
        </div>

        {/* Altitude & Velocity */}
        <ValueTile 
          label="Altitude" 
          value={currentPacket.alt_baro.toFixed(1)} 
          unit="m" 
          color="hsl(var(--telemetry-altitude))"
        />
        <ValueTile 
          label="Velocity" 
          value={currentPacket.velocity.toFixed(1)} 
          unit="m/s" 
          color="hsl(var(--telemetry-velocity))"
        />

        {/* Acceleration */}
        <ValueTile 
          label="Accel X" 
          value={currentPacket.accel_x_g.toFixed(2)} 
          unit="g" 
          color="hsl(24, 95%, 53%)"
        />
        <ValueTile 
          label="Accel Y" 
          value={currentPacket.accel_y_g.toFixed(2)} 
          unit="g" 
          color="hsl(45, 93%, 47%)"
        />
        <ValueTile 
          label="Accel Z" 
          value={currentPacket.accel_z_g.toFixed(2)} 
          unit="g" 
          color="hsl(330, 81%, 60%)"
        />

        {/* Gyroscope */}
        <ValueTile 
          label="Gyro X" 
          value={currentPacket.gyro_x_dps.toFixed(1)} 
          unit="°/s" 
          color="hsl(199, 89%, 48%)"
        />
        <ValueTile 
          label="Gyro Y" 
          value={currentPacket.gyro_y_dps.toFixed(1)} 
          unit="°/s" 
          color="hsl(280, 87%, 65%)"
        />
        <ValueTile 
          label="Gyro Z" 
          value={currentPacket.gyro_z_dps.toFixed(1)} 
          unit="°/s" 
          color="hsl(160, 84%, 39%)"
        />

        {/* Battery */}
        <ValueTile 
          label="Battery" 
          value={currentPacket.battery_v.toFixed(2)} 
          unit="V" 
          color={currentPacket.battery_percent < 20 ? 'hsl(var(--destructive))' : 'hsl(142, 71%, 45%)'}
        />
      </div>
    </div>
  );
}