
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Battery, Sun, Zap } from 'lucide-react';

interface PowerManagementProps {
  expanded?: boolean;
}

const PowerManagement: React.FC<PowerManagementProps> = ({ expanded = false }) => {
  const [powerData, setPowerData] = useState({
    batteryLevel: 78,
    batteryVoltage: 7.4,
    batteryCurrent: -1.2,
    solarPower: 12.5,
    systemPower: 8.3,
    solarPanels: [
      { id: 'X+', voltage: 4.1, current: 0.8, power: 3.28, status: 'NOMINAL' },
      { id: 'X-', voltage: 4.0, current: 0.7, power: 2.8, status: 'NOMINAL' },
      { id: 'Y+', voltage: 4.2, current: 0.9, power: 3.78, status: 'NOMINAL' },
      { id: 'Y-', voltage: 3.9, current: 0.6, power: 2.34, status: 'WARNING' },
      { id: 'Z+', voltage: 0.1, current: 0.0, power: 0.0, status: 'SHADOWED' },
      { id: 'Z-', voltage: 0.2, current: 0.0, power: 0.0, status: 'SHADOWED' }
    ]
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setPowerData(prev => ({
        ...prev,
        batteryLevel: Math.max(0, Math.min(100, prev.batteryLevel + (Math.random() - 0.5) * 0.5)),
        batteryVoltage: Math.max(6.0, Math.min(8.4, prev.batteryVoltage + (Math.random() - 0.5) * 0.1)),
        solarPower: Math.max(0, Math.min(15, prev.solarPower + (Math.random() - 0.5) * 2)),
        systemPower: Math.max(5, Math.min(12, prev.systemPower + (Math.random() - 0.5) * 0.5))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-400';
    if (level > 20) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getPanelStatusColor = (status: string) => {
    switch (status) {
      case 'NOMINAL': return 'bg-green-600';
      case 'WARNING': return 'bg-yellow-600';
      case 'SHADOWED': return 'bg-slate-600';
      default: return 'bg-red-600';
    }
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <Battery className="h-5 w-5" />
          <span>Power Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Battery Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Battery Level</span>
            <span className={`text-lg font-mono ${getBatteryColor(powerData.batteryLevel)}`}>
              {powerData.batteryLevel.toFixed(1)}%
            </span>
          </div>
          <Progress value={powerData.batteryLevel} className="h-3" />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Voltage: </span>
              <span className="text-white font-mono">{powerData.batteryVoltage.toFixed(2)}V</span>
            </div>
            <div>
              <span className="text-slate-400">Current: </span>
              <span className="text-white font-mono">{powerData.batteryCurrent.toFixed(2)}A</span>
            </div>
          </div>
        </div>

        {/* Power Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-slate-700 rounded-lg">
            <Sun className="h-6 w-6 text-yellow-400 mx-auto mb-1" />
            <p className="text-xs text-slate-400">Solar Input</p>
            <p className="text-lg font-mono text-yellow-400">{powerData.solarPower.toFixed(1)}W</p>
          </div>
          <div className="text-center p-3 bg-slate-700 rounded-lg">
            <Zap className="h-6 w-6 text-blue-400 mx-auto mb-1" />
            <p className="text-xs text-slate-400">System Load</p>
            <p className="text-lg font-mono text-blue-400">{powerData.systemPower.toFixed(1)}W</p>
          </div>
        </div>

        {expanded && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-slate-300">Solar Panel Status</h4>
            <div className="grid grid-cols-2 gap-2">
              {powerData.solarPanels.map((panel) => (
                <div key={panel.id} className="p-2 bg-slate-700 rounded text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{panel.id}</span>
                    <Badge className={getPanelStatusColor(panel.status)} variant="secondary">
                      {panel.status}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-slate-400">
                    <div>V: {panel.voltage.toFixed(1)}V</div>
                    <div>I: {panel.current.toFixed(1)}A</div>
                    <div>P: {panel.power.toFixed(1)}W</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PowerManagement;
