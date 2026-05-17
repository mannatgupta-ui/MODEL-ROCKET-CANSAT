
import { useTelemetryStore } from '@/stores/telemetryStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Navigation, RotateCcw, Target, Compass } from 'lucide-react';

const AttitudeControl = () => {
  const { currentPacket } = useTelemetryStore();

  const attitudeData = {
    mode: currentPacket?.state_text || 'IDLE',
    roll: currentPacket?.roll_deg || 0,
    pitch: currentPacket?.pitch_deg || 0,
    yaw: currentPacket?.yaw_deg || 0,
    angularVelocity: {
      x: currentPacket?.gyro_x_dps || 0,
      y: currentPacket?.gyro_y_dps || 0,
      z: currentPacket?.gyro_z_dps || 0
    },
    magnetometer: { x: 0, y: 0, z: 0 }, // Placeholder if not in packet
    gyroscope: {
      x: currentPacket?.gyro_x_dps || 0,
      y: currentPacket?.gyro_y_dps || 0,
      z: currentPacket?.gyro_z_dps || 0
    },
    sunSensor: { azimuth: 0, elevation: 0 },
    targetPointing: { ra: 0, dec: 0 },
    pointingError: 0
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'Ascent': return 'bg-red-600';
      case 'Parachute Ejection': return 'bg-purple-600';
      case 'Touch Down': return 'bg-green-600';
      default: return 'bg-slate-600';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Attitude Status */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Navigation className="h-5 w-5" />
            <span>Attitude Control</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Control Mode</span>
            <Badge className={getModeColor(attitudeData.mode)}>
              {attitudeData.mode}
            </Badge>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-slate-300">Attitude (degrees)</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Roll</span>
                <span className="text-sm font-mono text-white">{attitudeData.roll.toFixed(1)}°</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Pitch</span>
                <span className="text-sm font-mono text-white">{attitudeData.pitch.toFixed(1)}°</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Yaw</span>
                <span className="text-sm font-mono text-white">{attitudeData.yaw.toFixed(1)}°</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-slate-300">Angular Velocity (°/s)</h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center p-2 bg-slate-700 rounded">
                <div className="text-slate-400">X</div>
                <div className="font-mono text-white">{attitudeData.angularVelocity.x.toFixed(3)}</div>
              </div>
              <div className="text-center p-2 bg-slate-700 rounded">
                <div className="text-slate-400">Y</div>
                <div className="font-mono text-white">{attitudeData.angularVelocity.y.toFixed(3)}</div>
              </div>
              <div className="text-center p-2 bg-slate-700 rounded">
                <div className="text-slate-400">Z</div>
                <div className="font-mono text-white">{attitudeData.angularVelocity.z.toFixed(3)}</div>
              </div>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Target className="h-4 w-4 mr-2" />
              Point to Target
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              Detumble
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sensors */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Compass className="h-5 w-5" />
            <span>Attitude Sensors</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-slate-300">GPS Coordinates</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center p-2 bg-slate-700 rounded">
                <div className="text-slate-400">Latitude</div>
                <div className="font-mono text-white">{currentPacket?.gps_lat.toFixed(4) || '0.0000'}</div>
              </div>
              <div className="text-center p-2 bg-slate-700 rounded">
                <div className="text-slate-400">Longitude</div>
                <div className="font-mono text-white">{currentPacket?.gps_lon.toFixed(4) || '0.0000'}</div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-medium text-slate-300">GPS Altitude</h4>
            <div className="grid grid-cols-1 gap-4 text-sm">
              <div className="text-center p-2 bg-slate-700 rounded">
                <span className="text-slate-400">Altitude: </span>
                <span className="text-white font-mono">{currentPacket?.gps_alt.toFixed(1) || '0.0'}m</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Pointing Error</span>
              <span className="text-sm font-mono text-white">{attitudeData.pointingError.toFixed(2)}°</span>
            </div>
            <Progress value={(5 - attitudeData.pointingError) * 20} className="h-2" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AttitudeControl;
