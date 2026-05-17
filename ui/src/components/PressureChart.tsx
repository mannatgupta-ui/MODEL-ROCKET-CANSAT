
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Gauge } from 'lucide-react';

const PressureChart: React.FC = () => {
  const [pressureData, setPressureData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setPressureData(prev => {
        const newData = [
          ...prev,
          {
            time: now,
            pressure: 1013.25 + (Math.random() - 0.5) * 50,
          }
        ].slice(-100);
        return newData;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  const chartConfig = {
    pressure: {
      label: "Pressure",
      color: "#ff6b35",
    },
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <Gauge className="h-5 w-5" />
          <span>Pressure (hPa)</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ChartContainer config={chartConfig} className="h-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pressureData}>
                <XAxis 
                  dataKey="time" 
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={() => ''}
                />
                <YAxis 
                  domain={['dataMin - 10', 'dataMax + 10']}
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="pressure" 
                  stroke="#ff6b35" 
                  strokeWidth={3}
                  dot={false}
                  name="Pressure"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default PressureChart;
