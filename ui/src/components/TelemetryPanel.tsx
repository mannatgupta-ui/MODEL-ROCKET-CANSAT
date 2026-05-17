
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe, MapPin, Clock } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts';

interface TelemetryPanelProps {
  expanded?: boolean;
}

const TelemetryPanel: React.FC<TelemetryPanelProps> = ({ expanded = false }) => {
  const [telemetry, setTelemetry] = useState({
    altitude: 408.2,
    velocity: 7.66,
    latitude: 45.234,
    longitude: -122.567,
    inclination: 51.6,
    period: 92.8,
    apogee: 412.5,
    perigee: 403.9
  });

  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setTelemetry(prev => ({
        ...prev,
        altitude: prev.altitude + (Math.random() - 0.5) * 0.1,
        velocity: prev.velocity + (Math.random() - 0.5) * 0.01,
        latitude: prev.latitude + (Math.random() - 0.5) * 0.01,
        longitude: prev.longitude + (Math.random() - 0.5) * 0.01,
      }));

      setChartData(prev => {
        const newData = [
          ...prev,
          {
            time: now,
            altitude: telemetry.altitude + (Math.random() - 0.5) * 2,
            velocity: telemetry.velocity * 1000 + (Math.random() - 0.5) * 100,
            temperature: 20 + (Math.random() - 0.5) * 10,
          }
        ].slice(-50); // Keep last 50 points
        return newData;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [telemetry]);

  const chartConfig = {
    altitude: {
      label: "Altitude",
      color: "#00ff88",
    },
    velocity: {
      label: "Velocity", 
      color: "#ff6b35",
    },
    temperature: {
      label: "Temperature",
      color: "#ffd23f",
    },
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <Globe className="h-5 w-5" />
          <span>Orbital Telemetry</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-slate-400">Altitude</p>
            <p className="text-lg font-mono text-white">{telemetry.altitude.toFixed(1)} km</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Velocity</p>
            <p className="text-lg font-mono text-white">{telemetry.velocity.toFixed(2)} km/s</p>
          </div>
        </div>

        {expanded && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-400">Latitude</p>
                <p className="text-lg font-mono text-white">{telemetry.latitude.toFixed(3)}°</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Longitude</p>
                <p className="text-lg font-mono text-white">{telemetry.longitude.toFixed(3)}°</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-400">Inclination</p>
                <p className="text-lg font-mono text-white">{telemetry.inclination}°</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Period</p>
                <p className="text-lg font-mono text-white">{telemetry.period} min</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-400">Apogee</p>
                <p className="text-lg font-mono text-white">{telemetry.apogee} km</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Perigee</p>
                <p className="text-lg font-mono text-white">{telemetry.perigee} km</p>
              </div>
            </div>

            {/* Real-time Chart */}
            <div className="mt-6 h-64">
              <h4 className="text-sm font-medium text-slate-300 mb-2">Real-time Telemetry</h4>
              <ChartContainer config={chartConfig} className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis 
                      dataKey="time" 
                      type="number"
                      scale="time"
                      domain={['dataMin', 'dataMax']}
                      tickFormatter={(value) => new Date(value).toLocaleTimeString()}
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="altitude" 
                      stroke="#00ff88" 
                      strokeWidth={2}
                      dot={false}
                      name="Altitude (km)"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="velocity" 
                      stroke="#ff6b35" 
                      strokeWidth={2}
                      dot={false}
                      name="Velocity (m/s)"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="temperature" 
                      stroke="#ffd23f" 
                      strokeWidth={2}
                      dot={false}
                      name="Temperature (°C)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
          </>
        )}

        <div className="flex items-center space-x-2 pt-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-green-400">GPS Lock Active</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default TelemetryPanel;
