
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Clock, 
  Play, 
  Pause, 
  SkipForward, 
  Trash2, 
  Plus,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

const MissionControl = () => {
  const [commandQueue, setCommandQueue] = useState([
    { id: 1, command: 'TAKE_PHOTO', parameters: 'resolution=high', scheduledTime: '14:30:00', status: 'PENDING' },
    { id: 2, command: 'DEPLOY_PAYLOAD', parameters: '', scheduledTime: '15:00:00', status: 'PENDING' },
    { id: 3, command: 'POWER_CYCLE_RADIO', parameters: '', scheduledTime: '16:15:00', status: 'SCHEDULED' }
  ]);

  const [events, setEvents] = useState([
    { id: 1, time: '13:45:23', type: 'INFO', message: 'Telemetry beacon received' },
    { id: 2, time: '13:44:56', type: 'WARNING', message: 'Solar panel Y- performance degraded' },
    { id: 3, time: '13:43:12', type: 'SUCCESS', message: 'Attitude stabilization complete' },
    { id: 4, time: '13:42:07', type: 'INFO', message: 'Entering sunlight period' },
    { id: 5, time: '13:40:33', type: 'SUCCESS', message: 'Data download completed' }
  ]);

  const [newCommand, setNewCommand] = useState({
    command: '',
    parameters: '',
    time: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-600';
      case 'EXECUTING': return 'bg-blue-600';
      case 'COMPLETED': return 'bg-green-600';
      case 'FAILED': return 'bg-red-600';
      case 'SCHEDULED': return 'bg-purple-600';
      default: return 'bg-slate-600';
    }
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle className="h-4 w-4 text-green-400" />;
      case 'WARNING': return <AlertTriangle className="h-4 w-4 text-yellow-400" />;
      case 'ERROR': return <AlertTriangle className="h-4 w-4 text-red-400" />;
      default: return <Info className="h-4 w-4 text-blue-400" />;
    }
  };

  const addCommand = () => {
    if (newCommand.command && newCommand.time) {
      const command = {
        id: commandQueue.length + 1,
        command: newCommand.command,
        parameters: newCommand.parameters,
        scheduledTime: newCommand.time,
        status: 'PENDING'
      };
      setCommandQueue([...commandQueue, command]);
      setNewCommand({ command: '', parameters: '', time: '' });
    }
  };

  const removeCommand = (id: number) => {
    setCommandQueue(commandQueue.filter(cmd => cmd.id !== id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Command Queue */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Clock className="h-5 w-5" />
            <span>Command Queue</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Command Form */}
          <div className="space-y-2 p-3 bg-slate-700 rounded-lg">
            <h4 className="text-sm font-medium text-slate-300">Add Command</h4>
            <div className="grid grid-cols-2 gap-2">
              <Select value={newCommand.command} onValueChange={(value) => setNewCommand({...newCommand, command: value})}>
                <SelectTrigger className="bg-slate-600">
                  <SelectValue placeholder="Select command" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TAKE_PHOTO">Take Photo</SelectItem>
                  <SelectItem value="DEPLOY_PAYLOAD">Deploy Payload</SelectItem>
                  <SelectItem value="POWER_CYCLE_RADIO">Power Cycle Radio</SelectItem>
                  <SelectItem value="CHANGE_MODE">Change Mode</SelectItem>
                  <SelectItem value="DOWNLOAD_DATA">Download Data</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="Time (HH:MM:SS)"
                value={newCommand.time}
                onChange={(e) => setNewCommand({...newCommand, time: e.target.value})}
                className="bg-slate-600"
              />
            </div>
            <Input
              placeholder="Parameters (optional)"
              value={newCommand.parameters}
              onChange={(e) => setNewCommand({...newCommand, parameters: e.target.value})}
              className="bg-slate-600"
            />
            <Button onClick={addCommand} size="sm" className="w-full bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Command
            </Button>
          </div>

          {/* Command List */}
          <ScrollArea className="h-64">
            <div className="space-y-2">
              {commandQueue.map((command) => (
                <div key={command.id} className="p-3 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-white">{command.command}</span>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(command.status)}>
                        {command.status}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeCommand(command.id)}
                        className="h-6 w-6 p-0 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    <div>Time: {command.scheduledTime}</div>
                    {command.parameters && <div>Params: {command.parameters}</div>}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="flex space-x-2">
            <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700">
              <Play className="h-4 w-4 mr-2" />
              Execute
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
            <Button size="sm" variant="outline" className="flex-1">
              <SkipForward className="h-4 w-4 mr-2" />
              Skip
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Event Log */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-cyan-400">
            <Info className="h-5 w-5" />
            <span>Event Log</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {events.map((event) => (
                <div key={event.id} className="flex items-start space-x-3 p-2 hover:bg-slate-700 rounded">
                  {getEventIcon(event.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-slate-400 font-mono">{event.time}</span>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${
                          event.type === 'SUCCESS' ? 'bg-green-600' :
                          event.type === 'WARNING' ? 'bg-yellow-600' :
                          event.type === 'ERROR' ? 'bg-red-600' : 'bg-blue-600'
                        }`}
                      >
                        {event.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-white mt-1">{event.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default MissionControl;
