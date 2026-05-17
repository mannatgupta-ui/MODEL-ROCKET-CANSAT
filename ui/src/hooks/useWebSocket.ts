import { useEffect, useRef, useCallback } from 'react';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { TelemetryPacket, Command } from '@/types/telemetry';

const WS_URL = 'ws://localhost:8000/ws/telemetry';
const RECONNECT_DELAY = 3000;

export function useWebSocket(enabled: boolean = true) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { addPacket, setConnected, incrementCrcFailure, logCommand, acknowledgeCommand } = useTelemetryStore();

  const connect = useCallback(() => {
    if (!enabled) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Connected to telemetry server');
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Check if it's a command acknowledgement
          if (data.type === 'ack' && data.timestamp) {
            acknowledgeCommand(data.timestamp);
            return;
          }

          // Otherwise, treat as telemetry packet
          const packet = data as TelemetryPacket;
          
          // Basic CRC validation placeholder
          // In production, implement actual CRC16 check
          if (packet.crc16 !== undefined) {
            addPacket(packet);
          } else {
            incrementCrcFailure();
          }
        } catch (error) {
          console.error('[WS] Failed to parse message:', error);
          incrementCrcFailure();
        }
      };

      ws.onclose = () => {
        console.log('[WS] Disconnected');
        setConnected(false);
        
        // Attempt reconnection
        reconnectTimeoutRef.current = setTimeout(() => {
          console.log('[WS] Attempting reconnection...');
          connect();
        }, RECONNECT_DELAY);
      };

      ws.onerror = (error) => {
        console.error('[WS] Error:', error);
      };
    } catch (error) {
      console.error('[WS] Connection failed:', error);
      setConnected(false);
    }
  }, [enabled, addPacket, setConnected, incrementCrcFailure, acknowledgeCommand]);

  const sendCommand = useCallback((command: Command) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      const cmdWithTimestamp = { ...command, timestamp: Date.now() };
      ws.send(JSON.stringify(cmdWithTimestamp));
      logCommand(command.cmd);
      return true;
    }
    return false;
  }, [logCommand]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
  }, [setConnected]);

  useEffect(() => {
    if (enabled) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [enabled, connect, disconnect]);

  return { sendCommand, disconnect, reconnect: connect };
}
