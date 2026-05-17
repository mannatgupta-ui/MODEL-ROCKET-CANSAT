
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Cpu, 
  HardDrive, 
  Thermometer, 
  CheckCircle, 
  AlertTriangle,
  XCircle 
} from 'lucide-react';

const SystemStatus = () => {
  const [systems, setSystems] = useState({
    cpu: { usage: 45, temp: 32, status: 'NOMINAL' },
    memory: { usage: 67, available: 512, status: 'NOMINAL' },
    storage: { usage: 23, available: 2048, status: 'NOMINAL' },
    eps: { status: 'NOMINAL', voltage: 7.4 },
    adcs: { status: 'NOMINAL', mode: 'STABILIZED' },
    payload: { status: 'ACTIVE', temp: 28 }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setSystems(prev => ({
        ...prev,
        cpu: {
          ...prev.cpu,
          usage: Math.max(20, Math.min(80, prev.cpu.usage + (Math.random() - 0.5) * 10)),
          temp: Math.max(25, Math.min(45, prev.cpu.temp + (Math.random() - 0.5) * 2))
        },
        memory: {
          ...prev.memory,
          usage: Math.max(40, Math.min(90, prev.memory.usage + (Math.random() - 0.5) * 5))
        }
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'NOMINAL':
        return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'WARNING':
        return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case 'ERROR':
        return <XCircle className="h-4 w-4 text-red-400" />;
      default:
        return <CheckCircle className="h-4 w-4 text-green-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'NOMINAL':
        return 'bg-green-600';
      case 'WARNING':
        return 'bg-yellow-600';
      case 'ERROR':
        return 'bg-red-600';
      default:
        return 'bg-green-600';
    }
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <Cpu className="h-5 w-5" />
          <span>System Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* CPU Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">CPU Usage</span>
            <div className="flex items-center space-x-2">
              {getStatusIcon(systems.cpu.status)}
              <span className="text-sm">{systems.cpu.usage.toFixed(0)}%</span>
            </div>
          </div>
          <Progress value={systems.cpu.usage} className="h-2" />
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Temp: {systems.cpu.temp.toFixed(1)}°C</span>
            <Badge className={getStatusColor(systems.cpu.status)}>
              {systems.cpu.status}
            </Badge>
          </div>
        </div>

        {/* Memory Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Memory</span>
            <div className="flex items-center space-x-2">
              {getStatusIcon(systems.memory.status)}
              <span className="text-sm">{systems.memory.usage}%</span>
            </div>
          </div>
          <Progress value={systems.memory.usage} className="h-2" />
          <div className="text-xs text-slate-400">
            {systems.memory.available} MB Available
          </div>
        </div>

        {/* Subsystem Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-slate-300">Subsystems</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">EPS</span>
              <Badge className={getStatusColor(systems.eps.status)} variant="secondary">
                {systems.eps.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">ADCS</span>
              <Badge className={getStatusColor(systems.adcs.status)} variant="secondary">
                {systems.adcs.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Payload</span>
              <Badge className={getStatusColor(systems.payload.status)} variant="secondary">
                {systems.payload.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Storage</span>
              <Badge className={getStatusColor(systems.storage.status)} variant="secondary">
                {systems.storage.status}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SystemStatus;
