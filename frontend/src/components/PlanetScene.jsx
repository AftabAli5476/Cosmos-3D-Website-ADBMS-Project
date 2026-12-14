
import { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture, Html } from "@react-three/drei";

import {
  EffectComposer,
  Bloom
} from "@react-three/postprocessing";

import {
  Vector3,
  Color,
  SRGBColorSpace,
  BackSide,
  AdditiveBlending
} from "three";

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vPosition = mvPosition.xyz;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const earthFragment = `
  uniform sampler2D dayMap;
  uniform sampler2D nightMap;
  uniform vec3 sunDirection;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 light = normalize(sunDirection);

    float sunlight = dot(normal, light);

    float dayStrength = smoothstep(-0.15, 0.35, sunlight);

    vec3 dayColor = texture2D(dayMap, vUv).rgb;
    vec3 nightColor = texture2D(nightMap, vUv).rgb;

    vec3 day = dayColor *
      (0.08 + max(sunlight, 0.0) * 1.35);

    vec3 night = nightColor * 1.5 + dayColor * 0.025;

    vec3 finalColor = mix(night, day, dayStrength);

    vec3 viewDirection = normalize(-vPosition);
    vec3 halfVector = normalize(light + viewDirection);

    float specular = pow(
      max(dot(normal, halfVector), 0.0),
      70.0
    );

    float ocean = smoothstep(
      0.05,
      0.35,
      dayColor.b - dayColor.r
    );

    finalColor += vec3(0.7, 0.85, 1.0)
      * specular * ocean * dayStrength * 0.35;

    gl_FragColor = vec4(finalColor, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const cloudFragment = `
  uniform sampler2D cloudMap;
  uniform vec3 sunDirection;

  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    float cloud = texture2D(cloudMap, vUv).r;

    float light = max(
      dot(normalize(vNormal), normalize(sunDirection)),
      0.0
    );

    vec3 color = vec3(0.78, 0.85, 1.0)
      * (0.035 + light * 1.15);

    gl_FragColor = vec4(
      color,
      smoothstep(0.12, 0.9, cloud) * 0.85
    );

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const atmosphereFragment = `
  uniform vec3 sunDirection;

  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(-vPosition);

    float rim = pow(
      1.0 - abs(dot(normal, viewDirection)),
      4.0
    );

    float sunlight = smoothstep(
      -0.25,
      0.65,
      dot(normal, normalize(sunDirection))
    );

    vec3 atmosphere = mix(
      vec3(0.015, 0.06, 0.2),
      vec3(0.15, 0.48, 1.0),
      sunlight
    );

    gl_FragColor = vec4(
      atmosphere * rim * 2.0,
      rim * 0.65
    );
  }
`;

function RealisticEarth() {
  const earthRef = useRef();
  const cloudsRef = useRef();
  const groupRef = useRef();

  const [dayMap, nightMap, cloudMap] = useTexture([
    "/cinematic/earth-day.jpg",
    "/cinematic/earth-night.jpg",
    "/cinematic/earth-clouds.jpg"
  ]);

  dayMap.colorSpace = SRGBColorSpace;
  nightMap.colorSpace = SRGBColorSpace;

  dayMap.anisotropy = 8;
  nightMap.anisotropy = 8;
  cloudMap.anisotropy = 8;

  const sunDirection = useMemo(
    () => new Vector3(-0.8, 0.45, 0.6).normalize(),
    []
  );

  const earthUniforms = useMemo(() => ({
    dayMap: { value: dayMap },
    nightMap: { value: nightMap },
    sunDirection: { value: sunDirection }
  }), [dayMap, nightMap, sunDirection]);

  const cloudUniforms = useMemo(() => ({
    cloudMap: { value: cloudMap },
    sunDirection: { value: sunDirection }
  }), [cloudMap, sunDirection]);

  const atmosphereUniforms = useMemo(() => ({
    sunDirection: { value: sunDirection }
  }), [sunDirection]);

  useFrame((state, delta) => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.025;
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.032;
    }

    if (groupRef.current) {
      groupRef.current.rotation.y +=
        (state.pointer.x * 0.08 -
          groupRef.current.rotation.y) * 0.02;

      groupRef.current.rotation.x +=
        (state.pointer.y * 0.05 -
          groupRef.current.rotation.x) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>

      {/* EARTH SURFACE */}

      <mesh
        ref={earthRef}
        rotation={[0.1, 1.5, 0.15]}
      >
        <sphereGeometry args={[2.5, 128, 128]} />

        <shaderMaterial
          uniforms={earthUniforms}
          vertexShader={vertexShader}
          fragmentShader={earthFragment}
        />
      </mesh>

      {/* INDEPENDENT CLOUD LAYER */}

      <mesh
        ref={cloudsRef}
        rotation={[0.1, 1.5, 0.15]}
      >
        <sphereGeometry args={[2.525, 128, 128]} />

        <shaderMaterial
          uniforms={cloudUniforms}
          vertexShader={vertexShader}
          fragmentShader={cloudFragment}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* ATMOSPHERIC SCATTERING APPROXIMATION */}

      <mesh>
        <sphereGeometry args={[2.57, 128, 128]} />

        <shaderMaterial
          uniforms={atmosphereUniforms}
          vertexShader={vertexShader}
          fragmentShader={atmosphereFragment}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          side={BackSide}
          toneMapped={false}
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
    <mesh rotation={[0.2, 0.5, 0.1]}>
      <sphereGeometry args={[80, 64, 64]} />

      <meshBasicMaterial
        map={texture}
        side={BackSide}
        color={new Color("#626b85")}
        toneMapped={false}
      />
    </mesh>
  );
}

function CinematicScene() {
  return (
    <>
      <DeepSpace />

      <RealisticEarth />

      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.45}
          luminanceThreshold={0.85}
          luminanceSmoothing={0.4}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export default function PlanetScene() {
  return (
    <Canvas
      camera={{
        position: [0, 0.3, 8.5],
        fov: 43,
        near: 0.1,
        far: 200
      }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      }}
    >
      <color attach="background" args={["#020308"]} />

      <Suspense
        fallback={
          <Html center>
            <p style={{
              color: "white",
              whiteSpace: "nowrap",
              fontSize: "12px",
              letterSpacing: "3px"
            }}>
              INITIALIZING EARTH
            </p>
          </Html>
        }
      >
        <CinematicScene />
      </Suspense>
    </Canvas>
  );
}
