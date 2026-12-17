import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ArchitecturalBlocks() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime() * 0.15;
    groupRef.current.rotation.y = Math.sin(t) * 0.18;
    groupRef.current.rotation.x = Math.cos(t * 0.7) * 0.08;
  });

  return (
    <group ref={groupRef} position={[1.8, 0.3, -1.5]}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.4, 0.22, 1.4]} />
        <meshStandardMaterial color="#DFD9CE" roughness={0.92} metalness={0.02} />
      </mesh>
      <mesh position={[0.45, -0.1, 0.35]}>
        <boxGeometry args={[0.9, 1.1, 0.9]} />
        <meshStandardMaterial color="#D4CEC2" roughness={0.9} metalness={0.04} />
      </mesh>
      <mesh position={[-0.55, -0.35, -0.25]}>
        <boxGeometry args={[0.75, 0.75, 1.2]} />
        <meshStandardMaterial color="#A63D2F" roughness={0.85} metalness={0.05} />
      </mesh>
    </group>
  );
}

export default function Scene3D() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 opacity-65">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.8, 5.5], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#F4F2ED"]} />
        <ambientLight intensity={1.15} color="#FAF8F5" />
        <directionalLight position={[4, 6, 4]} intensity={1.1} color="#FFFDF9" />
        <directionalLight position={[-4, -2, 2]} intensity={0.4} color="#D8D2C7" />
        <ArchitecturalBlocks />
      </Canvas>
    </div>
  );
}