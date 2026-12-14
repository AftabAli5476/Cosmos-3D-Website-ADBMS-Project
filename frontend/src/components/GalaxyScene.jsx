
import { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  useTexture
} from "@react-three/drei";

import {
  EffectComposer,
  Bloom
} from "@react-three/postprocessing";

import {
  BufferGeometry,
  BufferAttribute,
  Color,
  AdditiveBlending,
  BackSide,
  SRGBColorSpace
} from "three";

const starVertex = `
  attribute float aSize;
  varying vec3 vColor;

  void main() {
    vColor = color;

    vec4 mvPosition =
      modelViewMatrix * vec4(position, 1.0);

    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = clamp(
      aSize * (180.0 / -mvPosition.z),
      1.0,
      12.0
    );
  }
`;

const starFragment = `
  varying vec3 vColor;

  void main() {
    float distanceToCenter =
      length(gl_PointCoord - vec2(0.5));

    if (distanceToCenter > 0.5) discard;

    float strength =
      exp(-distanceToCenter * distanceToCenter * 20.0);

    gl_FragColor = vec4(
      vColor * 1.6,
      strength
    );
  }
`;

function randomSpread() {
  return (Math.random() + Math.random() +
    Math.random() - 1.5);
}

function Galaxy({ paused, speed }) {
  const galaxyRef = useRef();

  const geometry = useMemo(() => {
    const count = 120000;
    const radius = 25;
    const branches = 4;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const innerColor = new Color("#ffce87");
    const middleColor = new Color("#e0d5ff");
    const outerColor = new Color("#527cff");
    const nebulaColor = new Color("#d65baf");

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      const isCore = Math.random() < 0.15;
      const isDisk = Math.random() < 0.22;

      const r = isCore
        ? Math.pow(Math.random(), 1.7) * 4
        : Math.pow(Math.random(), 0.85) * radius;

      const branchAngle =
        ((i % branches) / branches) * Math.PI * 2;

      const spinAngle = r * 0.24;

      const angle = isCore || isDisk
        ? Math.random() * Math.PI * 2
        : branchAngle + spinAngle;

      const spread = isCore
        ? 0.9
        : 0.35 + r * 0.065;

      positions[i3] =
        Math.cos(angle) * r +
        randomSpread() * spread;

      positions[i3 + 1] =
        randomSpread() *
        (isCore ? 2.8 : 0.65 + r * 0.025);

      positions[i3 + 2] =
        Math.sin(angle) * r +
        randomSpread() * spread;

      const color = innerColor.clone();

      if (r < 10) {
        color.lerp(middleColor, r / 10);
      } else {
        color.copy(middleColor).lerp(
          outerColor,
          (r - 10) / 15
        );
      }

      if (!isCore && Math.random() < 0.08) {
        color.lerp(nebulaColor, 0.65);
      }

      const brightness =
        0.35 + Math.random() * 0.65;

      color.multiplyScalar(brightness);

      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;

      sizes[i] =
        0.25 + Math.pow(Math.random(), 5) * 2.5;
    }

    const geo = new BufferGeometry();

    geo.setAttribute(
      "position",
      new BufferAttribute(positions, 3)
    );

    geo.setAttribute(
      "color",
      new BufferAttribute(colors, 3)
    );

    geo.setAttribute(
      "aSize",
      new BufferAttribute(sizes, 1)
    );

    return geo;
  }, []);

  useFrame((_, delta) => {
    if (galaxyRef.current && !paused) {
      galaxyRef.current.rotation.y +=
        delta * 0.025 * speed;
    }
  });

  return (
    <group ref={galaxyRef}>

      <points geometry={geometry}>
        <shaderMaterial
          vertexShader={starVertex}
          fragmentShader={starFragment}
          vertexColors
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>

      {/* Galactic core */}

      <mesh>
        <sphereGeometry args={[0.65, 48, 48]} />
        <meshBasicMaterial
          color={[2.5, 1.8, 0.9]}
          toneMapped={false}
        />
      </mesh>

    </group>
  );
}

function CosmicBackground() {
  const texture = useTexture(
    "/cinematic/milky-way.jpg"
  );

  texture.colorSpace = SRGBColorSpace;

  return (
    <mesh rotation={[0.2, 1.2, 0.3]}>
      <sphereGeometry args={[180, 48, 48]} />

      <meshBasicMaterial
        map={texture}
        side={BackSide}
        color="#34394f"
        toneMapped={false}
      />
    </mesh>
  );
}

export default function GalaxyScene({
  paused = false,
  speed = 1
}) {
  return (
    <Canvas
      camera={{
        position: [0, 30, 36],
        fov: 55,
        near: 0.1,
        far: 500
      }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        powerPreference: "high-performance"
      }}
    >

      <color attach="background" args={["#020308"]} />

      <Suspense fallback={null}>

        <CosmicBackground />

        <Stars
          radius={140}
          depth={60}
          count={6000}
          factor={3}
          saturation={0.2}
          fade
          speed={0.15}
        />

        <Galaxy
          paused={paused}
          speed={speed}
        />

      </Suspense>

      <OrbitControls
        enableZoom
        enableRotate
        enablePan
        enableDamping
        dampingFactor={0.05}
        minDistance={3}
        maxDistance={110}
      />

      <EffectComposer multisampling={0}>

        <Bloom
          intensity={0.85}
          luminanceThreshold={0.35}
          luminanceSmoothing={0.8}
          mipmapBlur
        />

      </EffectComposer>

    </Canvas>
  );
}
