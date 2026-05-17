import { create } from 'zustand';
import { TelemetryPacket, ProcessedTelemetry, ConnectionStats, FLIGHT_STATES } from '@/types/telemetry';

const HISTORY_LENGTH = 600; // 30 seconds at 20Hz
const SPARKLINE_LENGTH = 100;

interface TelemetryState {
  currentPacket: ProcessedTelemetry | null;
  history: ProcessedTelemetry[];
  sparklineData: Record<string, number[]>;
  connectionStats: ConnectionStats;
  alsTimer: number | null;
  alsActive: boolean;
  alsCompleted: boolean;
  isPaused: boolean;
  isReplayMode: boolean;
  replayData: ProcessedTelemetry[];
  replayIndex: number;
  commandLog: Array<{ cmd: string; timestamp: number; ack: boolean }>;
  
  // Actions
  addPacket: (packet: TelemetryPacket) => void;
  setConnected: (connected: boolean) => void;
  incrementCrcFailure: () => void;
  startAlsTimer: () => void;
  cancelAlsTimer: () => void;
  tickAlsTimer: () => void;
  completeAlsTimer: () => void;
  togglePause: () => void;
  clearData: () => void;
  loadReplayData: (data: ProcessedTelemetry[]) => void;
  setReplayIndex: (index: number) => void;
  exitReplayMode: () => void;
  logCommand: (cmd: string, ack?: boolean) => void;
  acknowledgeCommand: (timestamp: number) => void;
}

function processPacket(packet: TelemetryPacket): ProcessedTelemetry {
  const ACCEL_SCALE = 1000; // mg to g
  const GYRO_SCALE = 100;   // raw to deg/s
  const ORIENTATION_SCALE = 100; // raw to deg
  const BATTERY_MIN = 3000;
  const BATTERY_MAX = 4200;

  return {
    ...packet,
    accel_x_g: packet.accel_x / ACCEL_SCALE,
    accel_y_g: packet.accel_y / ACCEL_SCALE,
    accel_z_g: packet.accel_z / ACCEL_SCALE,
    gyro_x_dps: packet.gyro_x / GYRO_SCALE,
    gyro_y_dps: packet.gyro_y / GYRO_SCALE,
    gyro_z_dps: packet.gyro_z / GYRO_SCALE,
    battery_v: packet.battery_mv / 1000,
    battery_percent: Math.min(100, Math.max(0, ((packet.battery_mv - BATTERY_MIN) / (BATTERY_MAX - BATTERY_MIN)) * 100)),
    pitch_deg: packet.pitch / ORIENTATION_SCALE,
    yaw_deg: packet.yaw / ORIENTATION_SCALE,
    roll_deg: packet.roll / ORIENTATION_SCALE,
    state_text: FLIGHT_STATES[packet.state] || 'UNKNOWN',
    timestamp_human: new Date(packet.timestamp_ms).toISOString().substr(11, 12),
  };
}

function updateSparkline(current: number[], value: number): number[] {
  const newData = [...current, value];
  if (newData.length > SPARKLINE_LENGTH) {
    return newData.slice(-SPARKLINE_LENGTH);
  }
  return newData;
}

export const useTelemetryStore = create<TelemetryState>((set, get) => ({
  currentPacket: null,
  history: [],
  sparklineData: {
    alt_baro: [],
    velocity: [],
    accel_x_g: [],
    accel_y_g: [],
    accel_z_g: [],
    gyro_x_dps: [],
    gyro_y_dps: [],
    gyro_z_dps: [],
    battery_v: [],
  },
  connectionStats: {
    connected: false,
    lastPacketTime: 0,
    latency: 0,
    packetRate: 0,
    crcFailures: 0,
    packetLoss: 0,
    totalPackets: 0,
  },
  alsTimer: null,
  alsActive: false,
  alsCompleted: false,
  isPaused: false,
  isReplayMode: false,
  replayData: [],
  replayIndex: 0,
  commandLog: [],

  addPacket: (packet) => {
    const state = get();
    if (state.isPaused && !state.isReplayMode) return;

    const processed = processPacket(packet);
    const now = Date.now();
    const prevStats = state.connectionStats;
    
    // Calculate packet rate (moving average)
    const timeDiff = now - prevStats.lastPacketTime;
    const instantRate = timeDiff > 0 ? 1000 / timeDiff : 0;
    const packetRate = prevStats.packetRate > 0 
      ? prevStats.packetRate * 0.9 + instantRate * 0.1 
      : instantRate;

    // Calculate packet loss
    const expectedId = state.currentPacket 
      ? state.currentPacket.packet_id + 1 
      : packet.packet_id;
    const lostPackets = packet.packet_id > expectedId ? packet.packet_id - expectedId : 0;
    const totalPackets = prevStats.totalPackets + 1 + lostPackets;
    const packetLoss = (lostPackets / totalPackets) * 100;

    set({
      currentPacket: processed,
      history: [...state.history.slice(-(HISTORY_LENGTH - 1)), processed],
      sparklineData: {
        alt_baro: updateSparkline(state.sparklineData.alt_baro, processed.alt_baro),
        velocity: updateSparkline(state.sparklineData.velocity, processed.velocity),
        accel_x_g: updateSparkline(state.sparklineData.accel_x_g, processed.accel_x_g),
        accel_y_g: updateSparkline(state.sparklineData.accel_y_g, processed.accel_y_g),
        accel_z_g: updateSparkline(state.sparklineData.accel_z_g, processed.accel_z_g),
        gyro_x_dps: updateSparkline(state.sparklineData.gyro_x_dps, processed.gyro_x_dps),
        gyro_y_dps: updateSparkline(state.sparklineData.gyro_y_dps, processed.gyro_y_dps),
        gyro_z_dps: updateSparkline(state.sparklineData.gyro_z_dps, processed.gyro_z_dps),
        battery_v: updateSparkline(state.sparklineData.battery_v, processed.battery_v),
      },
      connectionStats: {
        connected: true,
        lastPacketTime: now,
        latency: now - packet.timestamp_ms,
        packetRate,
        crcFailures: prevStats.crcFailures,
        packetLoss,
        totalPackets,
      },
    });
  },

  setConnected: (connected) => set((state) => ({
    connectionStats: { ...state.connectionStats, connected },
  })),

  incrementCrcFailure: () => set((state) => ({
    connectionStats: { 
      ...state.connectionStats, 
      crcFailures: state.connectionStats.crcFailures + 1 
    },
  })),

  startAlsTimer: () => set({ alsTimer: 120, alsActive: true, alsCompleted: false }),

  cancelAlsTimer: () => set({ alsTimer: null, alsActive: false, alsCompleted: false }),

  completeAlsTimer: () => set({ alsTimer: null, alsActive: false, alsCompleted: true }),

  tickAlsTimer: () => set((state) => {
    if (state.alsTimer === null || state.alsTimer <= 0) {
      return { alsTimer: null, alsActive: false };
    }
    return { alsTimer: state.alsTimer - 1 };
  }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  clearData: () => set({
    history: [],
    sparklineData: {
      alt_baro: [],
      velocity: [],
      accel_x_g: [],
      accel_y_g: [],
      accel_z_g: [],
      gyro_x_dps: [],
      gyro_y_dps: [],
      gyro_z_dps: [],
      battery_v: [],
    },
    connectionStats: {
      connected: get().connectionStats.connected,
      lastPacketTime: 0,
      latency: 0,
      packetRate: 0,
      crcFailures: 0,
      packetLoss: 0,
      totalPackets: 0,
    },
  }),

  loadReplayData: (data) => set({
    replayData: data,
    replayIndex: 0,
    isReplayMode: true,
    isPaused: true,
  }),

  setReplayIndex: (index) => {
    const state = get();
    if (index >= 0 && index < state.replayData.length) {
      set({ 
        replayIndex: index,
        currentPacket: state.replayData[index],
      });
    }
  },

  exitReplayMode: () => set({
    isReplayMode: false,
    replayData: [],
    replayIndex: 0,
  }),

  logCommand: (cmd, ack = false) => set((state) => ({
    commandLog: [...state.commandLog, { cmd, timestamp: Date.now(), ack }],
  })),

  acknowledgeCommand: (timestamp) => set((state) => ({
    commandLog: state.commandLog.map((c) =>
      c.timestamp === timestamp ? { ...c, ack: true } : c
    ),
  })),
}));
