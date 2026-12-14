
import { useRef, useMemo, useLayoutEffect } from "react";
import { useFrame } from "@react-three/fiber";

import {
  Object3D,
  Color,
  IcosahedronGeometry,
  Vector3
} from "three";

export default function AsteroidBelt({
  paused = false,
  speed = 1
}) {
  const meshRef = useRef();

  const count = 1800;

  const dummy = useMemo(() => new Object3D(), []);

  // Irregular rocky geometry

  const geometry = useMemo(() => {
    const geo = new IcosahedronGeometry(1, 1);
    const positions = geo.attributes.position;
    const vertex = new Vector3();

    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i);

      const distortion =
        1 +
        Math.sin(vertex.x * 13) *
        Math.cos(vertex.y * 17) *
        Math.sin(vertex.z * 11) * 0.28;

      vertex.multiplyScalar(distortion);

      positions.setXYZ(
        i,
        vertex.x,
        vertex.y,
        vertex.z
      );
    }

    geo.computeVertexNormals();

    return geo;
  }, []);

  // Natural asteroid distribution

  const asteroids = useMemo(() => {
    return Array.from({ length: count }, () => ({
      angle: Math.random() * Math.PI * 2,

      radius: 10.9 + Math.random() * 2.1,

      height: (Math.random() - 0.5) * 0.65,

      size: 0.012 + Math.pow(Math.random(), 3) * 0.055,

      scaleX: 0.7 + Math.random() * 0.8,
      scaleY: 0.6 + Math.random() * 0.7,
      scaleZ: 0.7 + Math.random() * 0.8,

      rotationX: Math.random() * Math.PI * 2,
      rotationY: Math.random() * Math.PI * 2,

      spin: 0.05 + Math.random() * 0.15,

      orbitSpeed: 0.035 + Math.random() * 0.018,

      shade: Math.random()
    }));
  }, []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const color = new Color();

    asteroids.forEach((asteroid, index) => {
      color.setHSL(
        0.07 + asteroid.shade * 0.03,
        0.12,
        0.06 + asteroid.shade * 0.12
      );

      mesh.setColorAt(index, color);
    });

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [asteroids]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    asteroids.forEach((asteroid, index) => {
      if (!paused) {
        asteroid.angle +=
          delta * asteroid.orbitSpeed * speed;

        asteroid.rotationX +=
          delta * asteroid.spin * speed;

        asteroid.rotationY +=
          delta * asteroid.spin * 0.7 * speed;
      }

      dummy.position.set(
        Math.cos(asteroid.angle) * asteroid.radius,
        asteroid.height,
        Math.sin(asteroid.angle) * asteroid.radius
      );

      dummy.rotation.set(
        asteroid.rotationX,
        asteroid.rotationY,
        asteroid.angle
      );

      dummy.scale.set(
        asteroid.size * asteroid.scaleX,
        asteroid.size * asteroid.scaleY,
        asteroid.size * asteroid.scaleZ
      );

      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, null, count]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        color="#ffffff"
        roughness={1}
        metalness={0}
        flatShading
      />
    </instancedMesh>
  );
}
