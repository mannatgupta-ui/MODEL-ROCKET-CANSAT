
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { Thermometer } from 'lucide-react';

const TemperatureChart: React.FC = () => {
  const [tempData, setTempData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setTempData(prev => {
        const newData = [
          ...prev,
          {
            time: now,
            temperature: 22 + (Math.random() - 0.5) * 8,
          }
        ].slice(-100);
        return newData;
      });
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const chartConfig = {
    temperature: {
      label: "Temperature",
      color: "#ffd23f",
    },
  };

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-cyan-400">
          <Thermometer className="h-5 w-5" />
          <span>System Temperature (°C)</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ChartContainer config={chartConfig} className="h-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempData}>
                <XAxis 
                  dataKey="time" 
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={() => ''}
                />
                <YAxis 
                  domain={['dataMin - 2', 'dataMax + 2']}
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#ffd23f" 
                  strokeWidth={3}
                  dot={false}
                  name="Temperature"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TemperatureChart;
