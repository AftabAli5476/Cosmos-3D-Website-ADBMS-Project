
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
  DoubleSide,
  SRGBColorSpace
} from "three";

const diskVertex = `
  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vPosition = position;

    gl_Position =
      projectionMatrix *
      modelViewMatrix *
      vec4(position, 1.0);
  }
`;

const diskFragment = `
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vPosition;

  void main() {
    float radius = length(vPosition.xy);
    float angle = atan(vPosition.y, vPosition.x);

    float inner = smoothstep(2.45, 3.1, radius);
    float outer = 1.0 - smoothstep(6.0, 10.0, radius);

    float waves = sin(
      radius * 12.0 -
      angle * 3.0 +
      uTime * 0.7
    );

    float turbulence = sin(
      radius * 24.0 +
      angle * 8.0 -
      uTime
    );

    float bands =
      0.65 + waves * 0.2 + turbulence * 0.15;

    float heat = 1.0 -
      smoothstep(2.5, 9.0, radius);

    vec3 hot = vec3(3.5, 2.0, 0.85);
    vec3 cold = vec3(0.9, 0.12, 0.015);

    vec3 color = mix(cold, hot, heat);

    float brightness =
      0.65 + 0.35 * cos(angle);

    gl_FragColor = vec4(
      color * bands * brightness,
      inner * outer * 0.85
    );
  }
`;

const particleVertex = `
  attribute float aSize;
  varying vec3 vColor;

  void main() {
    vColor = color;

    vec4 mvPosition =
      modelViewMatrix * vec4(position, 1.0);

    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = clamp(
      aSize * 100.0 / -mvPosition.z,
      1.0,
      7.0
    );
  }
`;

const particleFragment = `
  varying vec3 vColor;

  void main() {
    float d = length(
      gl_PointCoord - vec2(0.5)
    );

    if (d > 0.5) discard;

    float glow = exp(-d * d * 25.0);

    gl_FragColor = vec4(
      vColor * 1.5,
      glow * 0.7
    );
  }
`;

function AccretionDisk({ paused, speed }) {
  const diskRef = useRef();

  const uniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  useFrame((_, delta) => {
    if (!paused) {
      uniforms.uTime.value += delta * speed;

      if (diskRef.current) {
        diskRef.current.rotation.z +=
          delta * 0.06 * speed;
      }
    }
  });

  return (
    <mesh
      ref={diskRef}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <ringGeometry args={[2.45, 10, 256, 64]} />

      <shaderMaterial
        uniforms={uniforms}
        vertexShader={diskVertex}
        fragmentShader={diskFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        side={DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function CosmicParticles({ paused, speed }) {
  const particlesRef = useRef();

  const geometry = useMemo(() => {
    const count = 80000;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const hot = new Color("#fff0c2");
    const middle = new Color("#ff9d35");
    const cold = new Color("#ff3508");

    for (let i = 0; i < count; i++) {
      const index = i * 3;

      const radius =
        2.55 + Math.pow(Math.random(), 1.8) * 7.5;

      const angle = Math.random() * Math.PI * 2;

      positions[index] =
        Math.cos(angle) * radius;

      positions[index + 1] =
        (Math.random() - 0.5) *
        (0.12 + radius * 0.045);

      positions[index + 2] =
        Math.sin(angle) * radius;

      const color = hot.clone();

      if (radius < 5) {
        color.lerp(middle, (radius - 2.55) / 2.45);
      } else {
        color.copy(middle).lerp(
          cold,
          Math.min((radius - 5) / 5, 1)
        );
      }

      color.multiplyScalar(
        0.4 + Math.random() * 0.6
      );

      colors[index] = color.r;
      colors[index + 1] = color.g;
      colors[index + 2] = color.b;

      sizes[i] =
        0.15 + Math.pow(Math.random(), 4) * 1.2;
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
    if (particlesRef.current && !paused) {
      particlesRef.current.rotation.y +=
        delta * 0.12 * speed;
    }
  });

  return (
    <points ref={particlesRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        vertexColors
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function PhotonRing() {
  return (
    <group>

      <mesh>
        <torusGeometry args={[2.48, 0.035, 24, 256]} />

        <meshBasicMaterial
          color={[3.5, 1.9, 0.65]}
          toneMapped={false}
        />
      </mesh>

      <mesh>
        <torusGeometry args={[2.56, 0.065, 24, 256]} />

        <meshBasicMaterial
          color="#ff8b36"
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>

    </group>
  );
}

function DeepSpace() {
  const texture = useTexture(
    "/cinematic/milky-way.jpg"
  );

  texture.colorSpace = SRGBColorSpace;

  return (
    <mesh rotation={[0.3, 1.2, 0.1]}>
      <sphereGeometry args={[150, 64, 64]} />

      <meshBasicMaterial
        map={texture}
        side={BackSide}
        color="#44414d"
        toneMapped={false}
      />
    </mesh>
  );
}

function BlackHole({ paused, speed }) {
  return (
    <>

      {/* DARK CENTRAL SHADOW */}

      <mesh>
        <sphereGeometry args={[2.35, 128, 128]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* GLOWING ACCRETION DISK */}

      <AccretionDisk
        paused={paused}
        speed={speed}
      />

      <CosmicParticles
        paused={paused}
        speed={speed}
      />

      {/* STYLIZED PHOTON RING */}

      <PhotonRing />

    </>
  );
}

export default function BlackHoleScene({
  paused = false,
  speed = 1
}) {
  return (
    <Canvas
      camera={{
        position: [0, 5.5, 23],
        fov: 48,
        near: 0.1,
        far: 400
      }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        powerPreference: "high-performance"
      }}
    >

      <color attach="background" args={["#010103"]} />

      <Suspense fallback={null}>

        <DeepSpace />

        <Stars
          radius={120}
          depth={50}
          count={5000}
          factor={2.5}
          saturation={0.1}
          fade
          speed={0.1}
        />

        <BlackHole
          paused={paused}
          speed={speed}
        />

      </Suspense>

      <OrbitControls
        enableZoom
        enableRotate
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={65}
      />

      <EffectComposer multisampling={0}>

        <Bloom
          intensity={1.1}
          luminanceThreshold={0.65}
          luminanceSmoothing={0.6}
          mipmapBlur
        />

      </EffectComposer>

    </Canvas>
  );
}
