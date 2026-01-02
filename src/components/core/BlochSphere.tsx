import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Text } from '@react-three/drei';
import * as THREE from 'three';

interface BlochVector {
  x: number;
  y: number;
  z: number;
}

interface BlochSphereProps {
   vector?: BlochVector;
   purity?: number;
   size?: number;
   className?: string;
   showAxes?: boolean;
   showGrid?: boolean;
   interactive?: boolean;
   highlightedAxis?: 'x' | 'y' | 'z' | null;
}

// Component for the quantum state vector
const QuantumStateVector: React.FC<{ vector: BlochVector; purity: number }> = ({ vector, purity }) => {
  // Normalize the vector to ensure it's on the unit sphere
  const normalizedVector = useMemo(() => {
    const length = Math.sqrt(vector.x ** 2 + vector.y ** 2 + vector.z ** 2);
    return length > 0 ? {
      x: vector.x / length,
      y: vector.y / length,
      z: vector.z / length
    } : { x: 0, y: 0, z: 1 };
  }, [vector]);

  // Check if vector is at default |0⟩ position
  const isAtDefault = useMemo(() => {
    return Math.abs(normalizedVector.x) < 0.1 &&
           Math.abs(normalizedVector.y) < 0.1 &&
           Math.abs(normalizedVector.z - 1) < 0.1;
  }, [normalizedVector]);

  return (
    <group>
      {/* Main vector line - thicker if not at default */}
      <Line
        points={[[0, 0, 0], [normalizedVector.x, normalizedVector.y, normalizedVector.z]]}
        color="#00ffff"
        lineWidth={isAtDefault ? 4 : 6}
      />

      {/* State point on sphere surface - larger if not at default */}
      <Sphere
        args={[isAtDefault ? 0.03 : 0.05, 16, 16]}
        position={[normalizedVector.x, normalizedVector.y, normalizedVector.z]}
      >
        <meshBasicMaterial color="#00ffff" />
      </Sphere>

      {/* Arrow tip - more prominent if not at default */}
      <group position={[normalizedVector.x * 0.9, normalizedVector.y * 0.9, normalizedVector.z * 0.9]}>
        <mesh>
          <coneGeometry args={[isAtDefault ? 0.025 : 0.04, isAtDefault ? 0.08 : 0.12, 8]} />
          <meshBasicMaterial color="#00ffff" />
        </mesh>
      </group>

      {/* State label if not at default position */}
      {!isAtDefault && (
        <Text
          position={[normalizedVector.x * 1.2, normalizedVector.y * 1.2, normalizedVector.z * 1.2]}
          fontSize={0.15}
          color="#00ffff"
          anchorX="center"
          anchorY="middle"
        >
          Output State
        </Text>
      )}
    </group>
  );
};

// Component for coordinate axes
const CoordinateAxes: React.FC<{ highlightedAxis?: 'x' | 'y' | 'z' | null }> = ({ highlightedAxis }) => {
  const getAxisColor = (axis: 'x' | 'y' | 'z') => {
    if (highlightedAxis === axis) {
      return '#ffff00'; // Bright yellow for highlighted axis
    }
    switch (axis) {
      case 'x': return '#ff4444'; // Bright red
      case 'y': return '#44ff44'; // Bright green
      case 'z': return '#4444ff'; // Bright blue
    }
  };

  const getLineWidth = (axis: 'x' | 'y' | 'z') => {
    return highlightedAxis === axis ? 12 : 8;
  };

  return (
    <group>
      {/* X-axis */}
      <Line points={[[-1.2, 0, 0], [1.2, 0, 0]]} color={getAxisColor('x')} lineWidth={getLineWidth('x')} />
      <Text
        position={[1.4, 0, 0]}
        fontSize={highlightedAxis === 'x' ? 0.3 : 0.25}
        color={getAxisColor('x')}
        anchorX="center"
        anchorY="middle"
      >
        X
      </Text>

      {/* Y-axis */}
      <Line points={[[0, -1.2, 0], [0, 1.2, 0]]} color={getAxisColor('y')} lineWidth={getLineWidth('y')} />
      <Text
        position={[0, 1.4, 0]}
        fontSize={highlightedAxis === 'y' ? 0.3 : 0.25}
        color={getAxisColor('y')}
        anchorX="center"
        anchorY="middle"
      >
        Y
      </Text>

      {/* Z-axis */}
      <Line points={[[0, 0, -1.2], [0, 0, 1.2]]} color={getAxisColor('z')} lineWidth={getLineWidth('z')} />
      <Text
        position={[0, 0, 1.4]}
        fontSize={highlightedAxis === 'z' ? 0.3 : 0.25}
        color={getAxisColor('z')}
        anchorX="center"
        anchorY="middle"
      >
        Z
      </Text>

      {/* Rotation indicator for highlighted axis */}
      {highlightedAxis && (
        <group>
          {/* Simple rotation arrows */}
          <Line points={[[1.0, 0.1, 0], [1.1, 0, 0], [1.0, -0.1, 0]]} color="#ffff00" lineWidth={3} />
          <Line points={[[-1.0, 0.1, 0], [-1.1, 0, 0], [-1.0, -0.1, 0]]} color="#ffff00" lineWidth={3} />
          {/* Rotation direction text */}
          <Text
            position={[0, 0, -1.6]}
            fontSize={0.12}
            color="#ffff00"
            anchorX="center"
            anchorY="middle"
          >
            Gate rotates π around {highlightedAxis.toUpperCase()}-axis
          </Text>
          <Text
            position={[0, 0, -1.8]}
            fontSize={0.1}
            color="#ffff00"
            anchorX="center"
            anchorY="middle"
          >
            Yellow highlighting shows rotation axis
          </Text>
        </group>
      )}
    </group>
  );
};



// Main Bloch Sphere component
const BlochSphere3D: React.FC<BlochSphereProps> = ({
  vector = { x: 0, y: 0, z: 1 },
  purity = 1,
  size = 400,
  className = "",
  showAxes = true,
  showGrid = true,
  interactive = true,
  highlightedAxis = null
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: '100%',
        height: '100%',
        aspectRatio: '1/1',
        minWidth: '300px',
        minHeight: '300px',
        maxWidth: '600px',
        maxHeight: '600px'
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="img"
      aria-label={`Bloch sphere visualization showing quantum state vector at coordinates x=${vector.x.toFixed(2)}, y=${vector.y.toFixed(2)}, z=${vector.z.toFixed(2)}. Purity: ${purity.toFixed(2)}. The Bloch sphere represents single-qubit quantum states geometrically, where each point on the sphere corresponds to a unique quantum state.`}
      tabIndex={interactive ? 0 : -1}
    >
      <Canvas
        camera={{ position: [3, 3, 3], fov: 50 }}
        style={{
          width: '100%',
          height: '100%',
          background: 'transparent'
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "default",
          stencil: false,
          depth: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2
        }}
        dpr={[1, 2]}
      >
        {/* Lighting setup */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <pointLight position={[-5, -5, -5]} intensity={0.5} />

        {/* Coordinate axes - render first so not obscured by sphere */}
        {showAxes && <CoordinateAxes highlightedAxis={highlightedAxis} />}

        {/* Bloch sphere wireframe - always visible */}
        <mesh>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial
            color="#00ffff"
            wireframe
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Quantum state vector - always visible */}
        <QuantumStateVector vector={vector} purity={purity} />

        {/* Controls */}
        {interactive && (
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={2}
            maxDistance={8}
            autoRotate={false}
          />
        )}
      </Canvas>

      {/* Hover tooltip */}
      {hovered && (
        <div className="absolute bottom-2 left-2 text-cyan-400 text-xs font-mono pointer-events-none" style={{ textShadow: '0 0 4px rgba(0, 255, 255, 0.5)' }} role="tooltip" aria-live="polite">
          <div>Vector: ({vector.x.toFixed(2)}, {vector.y.toFixed(2)}, {vector.z.toFixed(2)})</div>
          <div>Purity: {purity.toFixed(2)}</div>
        </div>
      )}
    </div>
  );
};

export default BlochSphere3D;
export type { BlochVector };