import { useRef, Suspense } from "react";
import AsteroidBelt from "./AsteroidBelt";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  Html,
  useTexture
} from "@react-three/drei";
import {
  SRGBColorSpace,
  DoubleSide,
  Vector3
} from "three";

// Planet Data

const planets = [
  {
    name: "Mercury",
    size: 0.35,
    distance: 4,
    speed: 0.8,
    texture: "/textures/mercury.jpg",
    type: "Rocky Planet",
    temperature: "167°C",
    gravity: "3.7 m/s²",
    description: "The smallest planet and closest to the Sun."
  },
  {
    name: "Venus",
    size: 0.55,
    distance: 6,
    speed: 0.6,
    texture: "/textures/venus.jpg",
    type: "Rocky Planet",
    temperature: "464°C",
    gravity: "8.87 m/s²",
    description: "The hottest planet in our solar system."
  },
  {
    name: "Earth",
    size: 0.6,
    distance: 8,
    speed: 0.45,
    texture: "/textures/earth.jpg",
    type: "Rocky Planet",
    temperature: "15°C",
    gravity: "9.81 m/s²",
    description: "Our home and the only known planet supporting life."
  },
  {
    name: "Mars",
    size: 0.45,
    distance: 10,
    speed: 0.35,
    texture: "/textures/mars.jpg",
    type: "Rocky Planet",
    temperature: "-65°C",
    gravity: "3.71 m/s²",
    description: "Known as the Red Planet."
  },
  {
    name: "Jupiter",
    size: 1.4,
    distance: 14,
    speed: 0.2,
    texture: "/textures/jupiter.jpg",
    type: "Gas Giant",
    temperature: "-110°C",
    gravity: "24.79 m/s²",
    description: "The largest planet in our solar system."
  },
  {
    name: "Saturn",
    size: 1.15,
    distance: 19,
    speed: 0.15,
    texture: "/textures/saturn.jpg",
    type: "Gas Giant",
    temperature: "-140°C",
    gravity: "10.44 m/s²",
    description: "Famous for its beautiful ring system."
  },
  {
    name: "Uranus",
    size: 0.85,
    distance: 24,
    speed: 0.1,
    texture: "/textures/uranus.jpg",
    type: "Ice Giant",
    temperature: "-195°C",
    gravity: "8.69 m/s²",
    description: "An ice giant that rotates on its side."
  },
  {
    name: "Neptune",
    size: 0.8,
    distance: 28,
    speed: 0.07,
    texture: "/textures/neptune.jpg",
    type: "Ice Giant",
    temperature: "-200°C",
    gravity: "11.15 m/s²",
    description: "The most distant planet from the Sun."
  }
];

// Sun

function Sun({ paused, speed }) {
  const sunRef = useRef();
  const texture = useTexture("/textures/sun.jpg");

  texture.colorSpace = SRGBColorSpace;

  useFrame((_, delta) => {
    if (sunRef.current && !paused) {
      sunRef.current.rotation.y += delta * 0.08 * speed;
    }
  });

  return (
    <group>
      <mesh ref={sunRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      <pointLight
        intensity={180}
        distance={100}
        decay={1}
        color="#fff0cc"
      />

      <Html position={[0, 2.5, 0]} center>
        <span className="planet-label">Sun</span>
      </Html>
    </group>
  );
}

// Orbital Path

function OrbitPath({ distance }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry
        args={[distance - 0.025, distance + 0.025, 128]}
      />

      <meshBasicMaterial
        color="#64748b"
        transparent
        opacity={0.35}
        side={DoubleSide}
      />
    </mesh>
  );
}

// Individual Planet

function Planet({
  data,
  index,
  onSelect,
  paused,
  speed,
  planetRefs
}) {
  const orbitRef = useRef();
  const planetRef = useRef();
  const angle = useRef(index * 0.9);

  const texture = useTexture(data.texture);

  texture.colorSpace = SRGBColorSpace;

  useFrame((_, delta) => {
    if (!paused) {
      angle.current += delta * data.speed * speed * 0.2;

      if (planetRef.current) {
        planetRef.current.rotation.y += delta * 0.4 * speed;
      }
    }

    if (orbitRef.current) {
      orbitRef.current.position.x =
        Math.cos(angle.current) * data.distance;

      orbitRef.current.position.z =
        Math.sin(angle.current) * data.distance;
    }
  });

  return (
    <>
      <OrbitPath distance={data.distance} />

      <group
        ref={(node) => {
          orbitRef.current = node;

          if (node) {
            planetRefs.current[data.name] = node;
          } else {
            delete planetRefs.current[data.name];
          }
        }}
        position={[
          Math.cos(angle.current) * data.distance,
          0,
          Math.sin(angle.current) * data.distance
        ]}
      >
        <mesh
          ref={planetRef}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(data);
          }}
        >
          <sphereGeometry args={[data.size, 64, 64]} />

          <meshStandardMaterial
            map={texture}
            roughness={0.9}
            metalness={0}
          />
        </mesh>

        {/* Saturn Rings */}

        {data.name === "Saturn" && (
          <mesh rotation={[-Math.PI / 2, 0.3, 0]}>
            <ringGeometry args={[1.5, 2.2, 128]} />

            <meshStandardMaterial
              color="#d6bd8c"
              transparent
              opacity={0.75}
              side={DoubleSide}
            />
          </mesh>
        )}

        <Html position={[0, data.size + 0.5, 0]} center>
          <button
            className="planet-label"
            onClick={() => onSelect(data)}
          >
            {data.name}
          </button>
        </Html>
      </group>
    </>
  );
}

// Cinematic Camera Controller

function CameraController({
  selectedPlanet,
  planetRefs,
  controlsRef,
  resetKey
}) {
  const previousPlanet = useRef(null);
  const previousReset = useRef(resetKey);
  const transitioning = useRef(false);
  const elapsed = useRef(0);

  const target = useRef(new Vector3());
  const desiredPosition = useRef(new Vector3());
  const previousTarget = useRef(new Vector3());
  const movement = useRef(new Vector3());
  const offset = useRef(new Vector3());

  useFrame(({ camera }, delta) => {
    const controls = controlsRef.current;

    if (!controls) return;

    const smooth = 1 - Math.exp(-4 * delta);
    const planetName = selectedPlanet?.name || null;

    if (
      previousPlanet.current !== planetName ||
      previousReset.current !== resetKey
    ) {
      previousPlanet.current = planetName;
      previousReset.current = resetKey;
      transitioning.current = true;
      elapsed.current = 0;
    }

    const planet = planetName
      ? planetRefs.current[planetName]
      : null;

    if (planetName && !planet) return;

    if (planet) {
      planet.getWorldPosition(target.current);

      if (transitioning.current) {
        elapsed.current += delta;

        const distance = Math.max(
          selectedPlanet.size * 5,
          3
        );

        offset.current.set(
          distance * 0.6,
          distance * 0.4,
          distance
        );

        desiredPosition.current
          .copy(target.current)
          .add(offset.current);

        camera.position.lerp(
          desiredPosition.current,
          smooth
        );

        controls.target.lerp(
          target.current,
          smooth
        );

        if (
          (
            camera.position.distanceTo(
              desiredPosition.current
            ) < 0.15 &&
            controls.target.distanceTo(
              target.current
            ) < 0.1
          ) ||
          elapsed.current > 2.5
        ) {
          camera.position.copy(desiredPosition.current);
          controls.target.copy(target.current);
          transitioning.current = false;
        }
      } else {
        movement.current
          .copy(target.current)
          .sub(previousTarget.current);

        camera.position.add(movement.current);
        controls.target.add(movement.current);
      }

      previousTarget.current.copy(target.current);

    } else if (transitioning.current) {
      elapsed.current += delta;

      desiredPosition.current.set(0, 40, 55);
      target.current.set(0, 0, 0);

      camera.position.lerp(
        desiredPosition.current,
        smooth
      );

      controls.target.lerp(
        target.current,
        smooth
      );

      if (
        (
          camera.position.distanceTo(
            desiredPosition.current
          ) < 0.1 &&
          controls.target.length() < 0.1
        ) ||
        elapsed.current > 2.5
      ) {
        camera.position.copy(desiredPosition.current);
        controls.target.copy(target.current);
        transitioning.current = false;
      }
    }

    controls.enabled = !transitioning.current;
    controls.update();
  });

  return null;
}

// Main Solar System

export default function SolarSystem({
  onSelect,
  paused,
  speed,
  selectedPlanet,
  resetKey,
  showAsteroids = true
}) {
  const controlsRef = useRef();
  const planetRefs = useRef({});

  return (
    <Canvas
      camera={{
        position: [0, 40, 55],
        fov: 60,
        near: 0.1,
        far: 500
      }}
      dpr={[1, 1.5]}
    >
      <color attach="background" args={["#03030c"]} />

      <ambientLight intensity={0.8} />

      <Stars
        radius={150}
        depth={60}
        count={4000}
        factor={4}
        fade
      />

      <Suspense
        fallback={
          <Html center>
            <p style={{
              color: "white",
              whiteSpace: "nowrap"
            }}>
              Loading Solar System...
            </p>
          </Html>
        }
      >
        <Sun paused={paused} speed={speed} />

        {showAsteroids && (
          <AsteroidBelt paused={paused} speed={speed} />
        )}

        {planets.map((planet, index) => (
          <Planet
            key={planet.name}
            data={planet}
            index={index}
            onSelect={onSelect}
            paused={paused}
            speed={speed}
            planetRefs={planetRefs}
          />
        ))}
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        enableZoom
        enablePan={!selectedPlanet}
        enableDamping
        dampingFactor={0.08}
        minDistance={
          selectedPlanet
            ? selectedPlanet.size * 2.5
            : 5
        }
        maxDistance={120}
      />

      <CameraController
        selectedPlanet={selectedPlanet}
        planetRefs={planetRefs}
        controlsRef={controlsRef}
        resetKey={resetKey}
      />
    </Canvas>
  );
}
