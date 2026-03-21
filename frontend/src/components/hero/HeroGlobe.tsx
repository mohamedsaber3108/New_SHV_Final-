import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const WireframeGlobe = () => {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, linePositions } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const radius = 2.2;

    for (let lat = -80; lat <= 80; lat += 20) {
      const phi = (90 - lat) * (Math.PI / 180);
      for (let lon = 0; lon < 360; lon += 8) {
        const theta = lon * (Math.PI / 180);
        pts.push(
          new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          )
        );
      }
    }

    for (let lon = 0; lon < 360; lon += 30) {
      const theta = lon * (Math.PI / 180);
      for (let lat = -90; lat <= 90; lat += 6) {
        const phi = (90 - lat) * (Math.PI / 180);
        pts.push(
          new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          )
        );
      }
    }

    const posArr = new Float32Array(pts.length * 3);
    pts.forEach((p, i) => {
      posArr[i * 3] = p.x;
      posArr[i * 3 + 1] = p.y;
      posArr[i * 3 + 2] = p.z;
    });

    const lineVerts: number[] = [];
    for (let lat = -80; lat <= 80; lat += 20) {
      const phi = (90 - lat) * (Math.PI / 180);
      const ringPts: THREE.Vector3[] = [];
      for (let lon = 0; lon < 360; lon += 8) {
        const theta = lon * (Math.PI / 180);
        ringPts.push(
          new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          )
        );
      }
      for (let i = 0; i < ringPts.length; i++) {
        const a = ringPts[i];
        const b = ringPts[(i + 1) % ringPts.length];
        lineVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }

    for (let lon = 0; lon < 360; lon += 30) {
      const theta = lon * (Math.PI / 180);
      const arcPts: THREE.Vector3[] = [];
      for (let lat = -90; lat <= 90; lat += 6) {
        const phi = (90 - lat) * (Math.PI / 180);
        arcPts.push(
          new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
          )
        );
      }
      for (let i = 0; i < arcPts.length - 1; i++) {
        lineVerts.push(
          arcPts[i].x, arcPts[i].y, arcPts[i].z,
          arcPts[i + 1].x, arcPts[i + 1].y, arcPts[i + 1].z
        );
      }
    }

    return {
      positions: posArr,
      linePositions: new Float32Array(lineVerts),
    };
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={positions.length / 3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#E8922A"
          size={0.03}
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
            count={linePositions.length / 3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#D9512B" transparent opacity={0.12} />
      </lineSegments>
    </group>
  );
};

const HeroGlobe = () => (
  <div className="w-full h-full min-h-[400px]">
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 45 }}
      style={{ background: "transparent" }}
      dpr={[1, 1.5]}
    >
      <ambientLight intensity={0.5} />
      <WireframeGlobe />
    </Canvas>
  </div>
);

export default HeroGlobe;
