import { useEffect, useRef, useCallback } from 'react';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { TelemetryPacket } from '@/types/telemetry';

const UPDATE_RATE = 50; // 20Hz

interface FlightPhase {
  duration: number;
  state: number;
  altitudeStart: number;
  altitudeEnd: number;
  velocityStart: number;
  velocityEnd: number;
}

const FLIGHT_PHASES: FlightPhase[] = [
  { duration: 3000, state: 1, altitudeStart: 0, altitudeEnd: 0, velocityStart: 0, velocityEnd: 0 }, // ARMED
  { duration: 5000, state: 2, altitudeStart: 0, altitudeEnd: 300, velocityStart: 0, velocityEnd: 150 }, // BOOST
  { duration: 8000, state: 3, altitudeStart: 300, altitudeEnd: 800, velocityStart: 150, velocityEnd: 10 }, // COAST
  { duration: 2000, state: 4, altitudeStart: 800, altitudeEnd: 820, velocityStart: 10, velocityEnd: -5 }, // APOGEE
  { duration: 10000, state: 5, altitudeStart: 820, altitudeEnd: 400, velocityStart: -5, velocityEnd: -30 }, // DROGUE
  { duration: 15000, state: 6, altitudeStart: 400, altitudeEnd: 5, velocityStart: -30, velocityEnd: -5 }, // MAIN
  { duration: 5000, state: 7, altitudeStart: 5, altitudeEnd: 0, velocityStart: -5, velocityEnd: 0 }, // LANDED
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function generateNoise(amplitude: number): number {
  return (Math.random() - 0.5) * 2 * amplitude;
}

export function useMockTelemetry(enabled: boolean = true) {
  const { addPacket, setConnected } = useTelemetryStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const packetIdRef = useRef(0);
  const startTimeRef = useRef(Date.now());
  const baseLatRef = useRef(12.9354);
  const baseLonRef = useRef(77.6789);

  const generatePacket = useCallback((): TelemetryPacket => {
    const elapsed = Date.now() - startTimeRef.current;
    let phaseTime = 0;
    let currentPhase = FLIGHT_PHASES[0];
    let phaseProgress = 0;

    // Find current phase
    for (const phase of FLIGHT_PHASES) {
      if (elapsed < phaseTime + phase.duration) {
        currentPhase = phase;
        phaseProgress = (elapsed - phaseTime) / phase.duration;
        break;
      }
      phaseTime += phase.duration;
    }

    // If past all phases, stay in landed
    if (elapsed >= FLIGHT_PHASES.reduce((sum, p) => sum + p.duration, 0)) {
      currentPhase = FLIGHT_PHASES[FLIGHT_PHASES.length - 1];
      phaseProgress = 1;
    }

    const altitude = lerp(currentPhase.altitudeStart, currentPhase.altitudeEnd, phaseProgress);
    const velocity = lerp(currentPhase.velocityStart, currentPhase.velocityEnd, phaseProgress);

    // Simulate accelerometer (mg)
    const accel_z = 980 + (currentPhase.state === 2 ? 3000 : 0) + generateNoise(50);
    const accel_x = generateNoise(100);
    const accel_y = generateNoise(100);

    // Simulate gyroscope (deg/s * 100)
    const gyro_x = generateNoise(200) + (currentPhase.state === 2 ? 500 : 0);
    const gyro_y = generateNoise(200);
    const gyro_z = generateNoise(100);

    // Orientation (raw * 100)
    const pitch = Math.sin(elapsed / 2000) * 1500 + generateNoise(50);
    const yaw = Math.sin(elapsed / 3000) * 500 + generateNoise(30);
    const roll = Math.sin(elapsed / 1500) * 1000 + generateNoise(40);

    // Battery discharge simulation
    const batteryDrain = elapsed / 1000 * 0.5; // 0.5mV per second
    const battery_mv = Math.max(3300, 4100 - batteryDrain);

    // GPS drift simulation
    const gps_lat = baseLatRef.current + generateNoise(0.0001);
    const gps_lon = baseLonRef.current + generateNoise(0.0001);

    packetIdRef.current++;

    return {
      header: 42341,
      packet_id: packetIdRef.current,
      timestamp_ms: Date.now(),
      alt_baro: Math.max(0, altitude + generateNoise(2)),
      velocity: velocity + generateNoise(0.5),
      accel_x: Math.round(accel_x),
      accel_y: Math.round(accel_y),
      accel_z: Math.round(accel_z),
      gyro_x: Math.round(gyro_x),
      gyro_y: Math.round(gyro_y),
      gyro_z: Math.round(gyro_z),
      battery_mv: Math.round(battery_mv),
      state: currentPhase.state,
      gps_lat,
      gps_lon,
      gps_alt: altitude + 940,
      pitch: Math.round(pitch),
      yaw: Math.round(yaw),
      roll: Math.round(roll),
      crc16: 12345,
    };
  }, []);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    
    startTimeRef.current = Date.now();
    packetIdRef.current = 0;
    setConnected(true);

    intervalRef.current = setInterval(() => {
      const packet = generatePacket();
      addPacket(packet);
    }, UPDATE_RATE);
  }, [addPacket, setConnected, generatePacket]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setConnected(false);
  }, [setConnected]);

  const reset = useCallback(() => {
    stop();
    startTimeRef.current = Date.now();
    packetIdRef.current = 0;
    start();
  }, [start, stop]);

  useEffect(() => {
    if (enabled) {
      start();
    }

    return () => {
      stop();
    };
  }, [enabled, start, stop]);

  return { start, stop, reset };
}
