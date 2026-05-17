
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Satellite, 
  Battery, 
  Thermometer, 
  Radio, 
  Navigation, 
  AlertTriangle,
  CheckCircle,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import TelemetryPanel from '@/components/TelemetryPanel';
import SystemStatus from '@/components/SystemStatus';
import PowerManagement from '@/components/PowerManagement';
import CommunicationPanel from '@/components/CommunicationPanel';
import AttitudeControl from '@/components/AttitudeControl';
import MissionControl from '@/components/MissionControl';
import GyroscopeChart from '@/components/GyroscopeChart';
import PressureChart from '@/components/PressureChart';
import TemperatureChart from '@/components/TemperatureChart';

const Index = () => {
  const [missionTime, setMissionTime] = useState(0);
  const [systemStatus, setSystemStatus] = useState('NOMINAL');
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setMissionTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatMissionTime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${days.toString().padStart(3, '0')}:${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 border-b border-slate-700 pb-4">
        <div className="flex items-center space-x-4">
          <Satellite className="h-8 w-8 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">Flight Computer Telemetry</h1>
            <p className="text-slate-400">Real-time Mission Control Interface</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="text-center">
            <p className="text-sm text-slate-400">Mission Time</p>
            <p className="text-xl font-mono text-cyan-400">{formatMissionTime(missionTime)}</p>
          </div>
          
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <CheckCircle className="h-5 w-5 text-green-400" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-400" />
            )}
            <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
              {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
          </div>
          
          <Badge 
            variant={systemStatus === 'NOMINAL' ? 'default' : 'destructive'}
            className={systemStatus === 'NOMINAL' ? 'bg-green-600' : ''}
          >
            {systemStatus}
          </Badge>
        </div>
      </div>

      {/* Main Interface */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6 bg-slate-800">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
          <TabsTrigger value="sensors">Sensors</TabsTrigger>
          <TabsTrigger value="power">Power</TabsTrigger>
          <TabsTrigger value="comm">Comm</TabsTrigger>
          <TabsTrigger value="attitude">Attitude</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <SystemStatus />
            <TelemetryPanel />
            <PowerManagement />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GyroscopeChart />
            <PressureChart />
          </div>
        </TabsContent>

        <TabsContent value="telemetry">
          <div className="space-y-4">
            <TelemetryPanel expanded />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <GyroscopeChart />
              <TemperatureChart />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="sensors" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GyroscopeChart />
            <PressureChart />
            <TemperatureChart />
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-cyan-400">Sensor Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Gyroscope</span>
                  <Badge className="bg-green-600">ACTIVE</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Pressure Sensor</span>
                  <Badge className="bg-green-600">ACTIVE</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Temperature Sensor</span>
                  <Badge className="bg-green-600">ACTIVE</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-300">Accelerometer</span>
                  <Badge className="bg-yellow-600">CALIBRATING</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="power">
          <PowerManagement expanded />
        </TabsContent>

        <TabsContent value="comm">
          <CommunicationPanel />
        </TabsContent>

        <TabsContent value="attitude">
          <AttitudeControl />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
