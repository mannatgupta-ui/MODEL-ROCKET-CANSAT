import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Text, Stars } from '@react-three/drei';
import { useTelemetryStore } from '@/stores/telemetryStore';
import { Button } from '@/components/ui/button';
import { Maximize2, Minimize2, RotateCcw, Compass, Activity } from 'lucide-react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

function Rocket() {
  const { currentPacket } = useTelemetryStore();
  const groupRef = useRef<THREE.Group>(null);
  const targetRotation = useRef({ x: 0, y: 0, z: 0 });

  const isParachute = currentPacket?.state === 5 || currentPacket?.state === 6;

  // Update target rotation from telemetry using standard orientation mapping
  // For a vertical rocket (Y-up):
  // Pitch -> Rotation around X
  // Roll  -> Rotation around Y
  // Yaw   -> Rotation around Z
  useMemo(() => {
    if (currentPacket) {
      targetRotation.current = {
        x: THREE.MathUtils.degToRad(currentPacket.pitch_deg || 0),
        y: THREE.MathUtils.degToRad(currentPacket.roll_deg || 0),
        z: THREE.MathUtils.degToRad(-currentPacket.yaw_deg || 0), // Invert yaw for correct direction
      };
    }
  }, [currentPacket]);

  // Smooth interpolation for fluid movement
  useFrame(() => {
    if (groupRef.current) {
      // Set rotation order to handle gimbal lock better for vertical objects
      groupRef.current.rotation.order = 'YXZ';

      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotation.current.x,
        0.05 // Reduced factor for smoother movement
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation.current.y,
        0.05
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        targetRotation.current.z,
        0.05
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Rocket Body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 2, 16]} />
        <meshStandardMaterial color="#e5e5e5" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Nose Cone */}
      <mesh position={[0, 1.3, 0]}>
        <coneGeometry args={[0.3, 0.6, 16]} />
        <meshStandardMaterial color="#ef4444" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Fins */}
      {[0, 90, 180, 270].map((angle, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(THREE.MathUtils.degToRad(angle)) * 0.35,
            -0.8,
            Math.cos(THREE.MathUtils.degToRad(angle)) * 0.35
          ]}
          rotation={[0, THREE.MathUtils.degToRad(angle), 0]}
        >
          <boxGeometry args={[0.02, 0.5, 0.4]} />
          <meshStandardMaterial color="#3b82f6" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}

      {/* Engine Nozzle */}
      <mesh position={[0, -1.1, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 0.2, 16]} />
        <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Parachute (when deployed) */}
      {isParachute && (
        <group position={[0, 2.5, 0]}>
          <mesh>
            <sphereGeometry args={[1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#f97316"
              side={THREE.DoubleSide}
              transparent
              opacity={0.8}
            />
          </mesh>
          {[0, 60, 120, 180, 240, 300].map((angle, i) => (
            <mesh key={i} position={[0, -0.5, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 1.5, 4]} />
              <meshStandardMaterial color="#92400e" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function AltitudeLabel() {
  const { currentPacket } = useTelemetryStore();
  const altitude = currentPacket?.alt_baro.toFixed(1) || '0.0';

  return (
    <Text
      position={[0, 3, 0]}
      fontSize={0.3}
      color="#22d3ee"
      anchorX="center"
      anchorY="middle"
    >
      {`ALT: ${altitude}m`}
    </Text>
  );
}

function StateLabel() {
  const { currentPacket } = useTelemetryStore();
  const state = currentPacket?.state_text || 'IDLE';

  return (
    <Text
      position={[0, -2.5, 0]}
      fontSize={0.25}
      color="#a855f7"
      anchorX="center"
      anchorY="middle"
    >
      {state}
    </Text>
  );
}

export function Rocket3D() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { currentPacket } = useTelemetryStore();

  const pitch = currentPacket?.pitch_deg ?? 0;
  const yaw = currentPacket?.yaw_deg ?? 0;
  const roll = currentPacket?.roll_deg ?? 0;

  return (
    <div className={cn(
      "relative rounded-lg border border-border overflow-hidden",
      isFullscreen
        ? "fixed inset-4 z-50 bg-background"
        : "h-full w-full"
    )}>
      {/* Enhanced Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [4, 3, 4], fov: 50 }}
        gl={{ antialias: true }}
        className="relative z-10"
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} color="#3b82f6" />
        <pointLight position={[5, 5, 5]} intensity={0.3} color="#a855f7" />

        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />

        <Rocket />
        <AltitudeLabel />
        <StateLabel />

        <Grid
          position={[0, -2, 0]}
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#334155"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#475569"
          fadeDistance={30}
          fadeStrength={1}
          followCamera={false}
        />

        <OrbitControls
          enablePan={false}
          minDistance={3}
          maxDistance={15}
          maxPolarAngle={Math.PI / 2}
        />


      </Canvas>

      {/* Fullscreen Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsFullscreen(!isFullscreen)}
        className="absolute top-2 right-2 z-20 h-8 w-8 bg-background/50 hover:bg-background/80"
      >
        {isFullscreen ? (
          <Minimize2 className="h-4 w-4" />
        ) : (
          <Maximize2 className="h-4 w-4" />
        )}
      </Button>

      {/* Orientation Values - Below Rocket */}
      <div className="absolute bottom-2 left-2 right-2 z-20">
        <div className="flex items-center justify-center gap-4 bg-background/80 backdrop-blur-sm rounded-lg px-3 py-2 border border-border/50">
          <div className="flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5 text-pink-500" />
            <span className="text-[10px] text-muted-foreground">PITCH</span>
            <span className="text-sm font-mono font-bold text-pink-500">{pitch.toFixed(1)}°</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-pink-500" />
            <span className="text-[10px] text-muted-foreground">YAW</span>
            <span className="text-sm font-mono font-bold text-pink-500">{yaw.toFixed(1)}°</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-pink-500" />
            <span className="text-[10px] text-muted-foreground">ROLL</span>
            <span className="text-sm font-mono font-bold text-pink-500">{roll.toFixed(1)}°</span>
          </div>
        </div>
      </div>
    </div>
  );
}