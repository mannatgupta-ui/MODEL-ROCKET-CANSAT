
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Radio, Wifi, Send, Download, Upload } from 'lucide-react';

const CommunicationPanel = () => {
  const [commData, setCommData] = useState({
    uplinkStatus: 'CONNECTED',
    downlinkStatus: 'CONNECTED',
    signalStrength: -85,
    dataRate: 9600,
    packetsReceived: 2847,
    packetsSent: 1923,
    lastContact: new Date(),
    nextPass: new Date(Date.now() + 3600000),
    frequency: 436.5,
    doppler: -2.3
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCommData(prev => ({
        ...prev,
        signalStrength: Math.max(-120, Math.min(-60, prev.signalStrength + (Math.random() - 0.5) * 10)),
        packetsReceived: prev.packetsReceived + Math.floor(Math.random() * 3),
        doppler: Math.max(-5, Math.min(5, prev.doppler + (Math.random() - 0.5) * 0.5))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getSignalStrengthColor = (strength: number) => {
    if (strength > -80) return 'text-green-400';
    if (strength > -100) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSignalBars = (strength: number) => {
    const normalized = Math.max(0, Math.min(100, ((strength + 120) / 60) * 100));
    return normalized;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Communication Status */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Radio className="h-5 w-5" />
            <span>Communication Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-400">Uplink</p>
              <Badge className={commData.uplinkStatus === 'CONNECTED' ? 'bg-green-600' : 'bg-red-600'}>
                {commData.uplinkStatus}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-slate-400">Downlink</p>
              <Badge className={commData.downlinkStatus === 'CONNECTED' ? 'bg-green-600' : 'bg-red-600'}>
                {commData.downlinkStatus}
              </Badge>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Signal Strength</span>
              <span className={`text-sm font-mono ${getSignalStrengthColor(commData.signalStrength)}`}>
                {commData.signalStrength} dBm
              </span>
            </div>
            <Progress value={getSignalBars(commData.signalStrength)} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Frequency: </span>
              <span className="text-white font-mono">{commData.frequency} MHz</span>
            </div>
            <div>
              <span className="text-slate-400">Doppler: </span>
              <span className="text-white font-mono">{commData.doppler.toFixed(1)} kHz</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-400">Data Rate: </span>
              <span className="text-white font-mono">{commData.dataRate} bps</span>
            </div>
            <div>
              <span className="text-slate-400">Mode: </span>
              <span className="text-white">AFSK</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Transfer */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Wifi className="h-5 w-5" />
            <span>Data Transfer</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-slate-700 rounded-lg">
              <Download className="h-6 w-6 text-green-400 mx-auto mb-1" />
              <p className="text-xs text-slate-400">Packets Received</p>
              <p className="text-lg font-mono text-green-400">{commData.packetsReceived}</p>
            </div>
            <div className="text-center p-3 bg-slate-700 rounded-lg">
              <Upload className="h-6 w-6 text-blue-400 mx-auto mb-1" />
              <p className="text-xs text-slate-400">Packets Sent</p>
              <p className="text-lg font-mono text-blue-400">{commData.packetsSent}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <span className="text-sm text-slate-400">Last Contact: </span>
              <span className="text-white text-sm">{commData.lastContact.toLocaleTimeString()}</span>
            </div>
            <div>
              <span className="text-sm text-slate-400">Next Pass: </span>
              <span className="text-white text-sm">{commData.nextPass.toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button size="sm" className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Send className="h-4 w-4 mr-2" />
              Send Command
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunicationPanel;
