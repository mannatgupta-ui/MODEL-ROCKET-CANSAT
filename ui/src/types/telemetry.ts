export interface TelemetryPacket {
  header: number;
  packet_id: number;
  timestamp_ms: number;
  alt_baro: number;
  velocity: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  gyro_x: number;
  gyro_y: number;
  gyro_z: number;
  battery_mv: number;
  state: number;
  gps_lat: number;
  gps_lon: number;
  gps_alt: number;
  pitch: number;
  yaw: number;
  roll: number;
  crc16: number;
}

export interface ProcessedTelemetry extends TelemetryPacket {
  accel_x_g: number;
  accel_y_g: number;
  accel_z_g: number;
  gyro_x_dps: number;
  gyro_y_dps: number;
  gyro_z_dps: number;
  battery_v: number;
  battery_percent: number;
  pitch_deg: number;
  yaw_deg: number;
  roll_deg: number;
  state_text: string;
  timestamp_human: string;
}

export interface ConnectionStats {
  connected: boolean;
  lastPacketTime: number;
  latency: number;
  packetRate: number;
  crcFailures: number;
  packetLoss: number;
  totalPackets: number;
}

export interface Command {
  cmd: string;
  source: string;
  timestamp?: number;
}

export const FLIGHT_STATES: Record<number, string> = {
  0: 'Launch Pad',
  1: 'Ascent',
  2: 'Parachute Ejection',
  3: 'Touch Down',
};

export const STATE_COLORS: Record<number, string> = {
  0: '#6b7280',   // Launch Pad - Gray
  1: '#ef4444',   // Ascent - Red
  2: '#8b5cf6',   // Parachute Ejection - Purple
  3: '#10b981',   // Touch Down - Green
};
