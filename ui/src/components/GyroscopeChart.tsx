
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts';
import { RotateCcw } from 'lucide-react';

const GyroscopeChart: React.FC = () => {
  const [gyroData, setGyroData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setGyroData(prev => {
        const newData = [
          ...prev,
          {
            time: now,
            gyroX: (Math.random() - 0.5) * 200,
            gyroY: (Math.random() - 0.5) * 200,
            gyroZ: (Math.random() - 0.5) * 200,
          }
        ].slice(-100);
        return newData;
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const chartConfig = {
    gyroX: {
      label: "Gyro X",
      color: "#ff0080",
    },
    gyroY: {
      label: "Gyro Y", 
      color: "#00ff80",
    },
    gyroZ: {
      label: "Gyro Z",
      color: "#0080ff",
    },
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <RotateCcw className="h-5 w-5" />
          <span>Gyroscope (°/s)</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ChartContainer config={chartConfig} className="h-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gyroData}>
                <XAxis 
                  dataKey="time" 
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={() => ''}
                />
                <YAxis 
                  domain={[-200, 200]}
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="gyroX" 
                  stroke="#ff0080" 
                  strokeWidth={2}
                  dot={false}
                  name="X-axis"
                />
                <Line 
                  type="monotone" 
                  dataKey="gyroY" 
                  stroke="#00ff80" 
                  strokeWidth={2}
                  dot={false}
                  name="Y-axis"
                />
                <Line 
                  type="monotone" 
                  dataKey="gyroZ" 
                  stroke="#0080ff" 
                  strokeWidth={2}
                  dot={false}
                  name="Z-axis"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default GyroscopeChart;
