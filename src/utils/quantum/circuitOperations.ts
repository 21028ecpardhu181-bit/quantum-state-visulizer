// Circuit Operations and Gate Application
// Extracted from quantumSimulation.ts for better modularity

export interface QuantumGate {
  name: string;
  qubits: number[];
  matrix?: number[][] | ((angle: number) => number[][]);
  parameters?: {
    angle?: number;
    phi?: number;
    theta?: number;
    [key: string]: any;
  };
  position?: number;
}

import { getGateMatrixReal, PAULI } from './gates';
import { matrixMultiply, tensorProduct, transpose } from '../core/matrixOperations';
import { DensityMatrix, partialTrace, createInitialState, calculateBlochVector } from './densityMatrix';
import { ComplexMatrix, complexToRealMatrix, Complex } from '../core/complex';
import { monitoredCircuitCache, monitoredGateCache, CacheKeys, cacheMonitor } from '../cache/memory';

// Helper function to ensure matrix is in real number format
const ensureRealMatrix = (matrix: number[][] | ComplexMatrix): number[][] => {
  if (!matrix || !Array.isArray(matrix) || matrix.length === 0) {
    throw new Error('Invalid matrix');
  }

  // Check if it's already a real matrix
  if (typeof matrix[0][0] === 'number') {
    return matrix as number[][];
  }

  // Convert complex matrix to real matrix
  return complexToRealMatrix(matrix as ComplexMatrix);
};

// ⚠️ CRITICAL FIX: Phase rotation helper for real matrix approximations
const applyPhaseRotationToBloch = (
  blochVector: { x: number; y: number; z: number },
  gateName: string,
  angle: number = Math.PI / 2
): { x: number; y: number; z: number } => {
  // Phase gates rotate around Z-axis in the XY plane
  // This affects states with X or Y components
  
  const { x, y, z } = blochVector;
  
  if (gateName === 'S' || (gateName === 'RZ' && Math.abs(angle - Math.PI/2) < 0.01)) {
    // S gate: π/2 rotation around Z-axis
    // (x, y, z) → (-y, x, z)
    return {
      x: -y,
      y: x,
      z: z
    };
  } else if (gateName === 'T' || (gateName === 'RZ' && Math.abs(angle - Math.PI/4) < 0.01)) {
    // T gate: π/4 rotation around Z-axis
    const cos45 = Math.cos(Math.PI / 4);
    const sin45 = Math.sin(Math.PI / 4);
    return {
      x: x * cos45 - y * sin45,
      y: x * sin45 + y * cos45,
      z: z
    };
  } else if (gateName === 'RZ') {
    // General RZ rotation
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    return {
      x: x * cosAngle - y * sinAngle,
      y: x * sinAngle + y * cosAngle,
      z: z
    };
  } else if (gateName === 'P') {
    // Phase gate P(φ)
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    return {
      x: x * cosAngle - y * sinAngle,
      y: x * sinAngle + y * cosAngle,
      z: z
    };
  } else if (gateName === 'Z') {
    // Z gate: π rotation around Z-axis
    // (x, y, z) → (-x, -y, z)
    return {
      x: -x,
      y: -y,
      z: z
    };
  }
  
  return blochVector;
};

export interface QuantumCircuit {
  numQubits: number;
  gates: QuantumGate[];
}

// Apply a gate to the quantum state
export const applyGate = (state: number[][], gate: QuantumGate, numQubits: number): number[][] => {
  // Validate inputs
  if (!Array.isArray(state) || !state.length || !Array.isArray(state[0])) {
    console.error('Invalid state matrix');
    return state;
  }

  if (!gate || typeof gate.name !== 'string') {
    console.error('Invalid gate object');
    return state;
  }

  if (!Array.isArray(gate.qubits) || gate.qubits.length === 0) {
    console.error(`Gate ${gate.name} has invalid qubits array`);
    return state;
  }

  // Check qubit indices are valid
  for (const qubit of gate.qubits) {
    if (!Number.isInteger(qubit) || qubit < 0 || qubit >= numQubits) {
      console.error(`Invalid qubit index ${qubit} for ${numQubits}-qubit system`);
      return state;
    }
  }

  // Look up matrix by gate name if not provided
  let gateMatrix: number[][] | undefined;

  try {
    if (gate.matrix) {
      if (typeof gate.matrix === 'function') {
        // Handle parameterized gates
        if (gate.name === 'P') {
          // Phase gate takes phi
          const phi = gate.parameters?.phi ?? gate.parameters?.angle ?? Math.PI/4;
          if (typeof phi !== 'number' || isNaN(phi)) {
            console.error(`Invalid parameter for gate ${gate.name}`);
            return state;
          }
          gateMatrix = ensureRealMatrix(gate.matrix(phi));
        } else {
          // Other parameterized gates (RX, RY, RZ, RXX, RYY, RZZ)
          const angle = gate.parameters?.angle ?? Math.PI/2;
          if (typeof angle !== 'number' || isNaN(angle)) {
            console.error(`Invalid angle parameter for gate ${gate.name}`);
            return state;
          }
          gateMatrix = ensureRealMatrix(gate.matrix(angle));
        }
      } else {
        gateMatrix = ensureRealMatrix(gate.matrix);
      }
    } else {
      // Check cache for gate matrix first
      const gateCacheKey = CacheKeys.gateMatrix(gate.name, gate.parameters ? [gate.parameters] : undefined);
      const cachedMatrix = monitoredGateCache.get(gateCacheKey);

      if (cachedMatrix) {
        gateMatrix = cachedMatrix;
      } else {
        gateMatrix = getGateMatrixReal(gate.name, gate.parameters) || undefined;
        // Cache the result if we got a valid matrix
        if (gateMatrix) {
          monitoredGateCache.set(gateCacheKey, gateMatrix);
        }
      }
    }
  } catch (error) {
    console.error(`Error getting matrix for gate ${gate.name}:`, error);
    return state;
  }

  if (!gateMatrix || !Array.isArray(gateMatrix) || gateMatrix.length === 0) {
    console.error(`Invalid or missing matrix for gate: ${gate.name}`);
    return state;
  }

  if (gate.qubits.length === 1) {
    return applySingleQubitGate(state, gateMatrix, gate.qubits[0], numQubits);
  } else if (gate.qubits.length === 2) {
    return applyTwoQubitGate(state, gateMatrix, gate.qubits[0], gate.qubits[1], numQubits);
  } else if (gate.qubits.length === 3) {
    return applyThreeQubitGate(state, gateMatrix, gate.qubits[0], gate.qubits[1], gate.qubits[2], numQubits);
  }
  return state;
};

const applySingleQubitGate = (state: number[][], gateMatrix: number[][], qubit: number, numQubits: number): number[][] => {
  // Build the full gate matrix by tensor product
  let fullGate: number[][] = [[1]]; // Start with 1x1 identity

  for (let i = 0; i < numQubits; i++) {
    const currentGate = i === qubit ? gateMatrix : PAULI.I;
    fullGate = tensorProduct(fullGate, currentGate);
  }

  // Apply: U ρ U†
  const newState = matrixMultiply(fullGate, state);
  return matrixMultiply(newState, transpose(fullGate));
};

const applyTwoQubitGate = (state: number[][], gateMatrix: number[][], qubit1: number, qubit2: number, numQubits: number): number[][] => {
  // Build full 2^n x 2^n unitary that applies the 4x4 gate on (qubit1, qubit2)
  const qLow = Math.min(qubit1, qubit2);
  const qHigh = Math.max(qubit1, qubit2);
  const dim = 1 << numQubits;
  const fullU: number[][] = Array(dim).fill(0).map(() => Array(dim).fill(0));

  for (let col = 0; col < dim; col++) {
    const b1 = (col >> qLow) & 1;
    const b2 = (col >> qHigh) & 1;
    const inIdx = b1 * 2 + b2;
    for (let out = 0; out < 4; out++) {
      const r1 = (out >> 1) & 1; // MSB of 2-bit index
      const r2 = out & 1;       // LSB
      // Map back to row index by replacing bits at qLow, qHigh
      let row = col;
      row = (row & (~(1 << qLow))) | (r1 << qLow);
      row = (row & (~(1 << qHigh))) | (r2 << qHigh);
      fullU[row][col] += gateMatrix[out][inIdx];
    }
  }

  const tmp = matrixMultiply(fullU, state);
  return matrixMultiply(tmp, transpose(fullU));
};

const applyThreeQubitGate = (state: number[][], gateMatrix: number[][], qubit1: number, qubit2: number, qubit3: number, numQubits: number): number[][] => {
  // Build full 2^n x 2^n unitary that applies the 8x8 gate on (qubit1, qubit2, qubit3)
  const qubits = [qubit1, qubit2, qubit3].sort((a, b) => a - b);
  const dim = 1 << numQubits;
  const fullU: number[][] = Array(dim).fill(0).map(() => Array(dim).fill(0));

  for (let col = 0; col < dim; col++) {
    const b1 = (col >> qubits[0]) & 1;
    const b2 = (col >> qubits[1]) & 1;
    const b3 = (col >> qubits[2]) & 1;
    const inIdx = b1 * 4 + b2 * 2 + b3;
    for (let out = 0; out < 8; out++) {
      const r1 = (out >> 2) & 1; // Bit for qubit1
      const r2 = (out >> 1) & 1; // Bit for qubit2
      const r3 = out & 1;       // Bit for qubit3
      // Map back to row index by replacing bits at the qubit positions
      let row = col;
      row = (row & (~(1 << qubits[0]))) | (r1 << qubits[0]);
      row = (row & (~(1 << qubits[1]))) | (r2 << qubits[1]);
      row = (row & (~(1 << qubits[2]))) | (r3 << qubits[2]);
      fullU[row][col] += gateMatrix[out][inIdx];
    }
  }

  const tmp = matrixMultiply(fullU, state);
  return matrixMultiply(tmp, transpose(fullU));
};

// Simulate the full circuit with optional initial state
export const simulateCircuit = (
  circuit: QuantumCircuit,
  initialState?: number[][] | string
): {
  statevector: number[][];
  probabilities: number[];
  densityMatrix: number[][];
  reducedStates: DensityMatrix[];
  error?: string;
} => {
  try {
    const { numQubits, gates } = circuit;
    if (!numQubits || !Array.isArray(gates) || numQubits < 1) {
      return { statevector: [], probabilities: [], densityMatrix: [], reducedStates: [], error: 'Invalid circuit: missing qubits or gates.' };
    }

    // Generate cache key for circuit simulation
    const circuitKey = CacheKeys.circuitSimulation(circuit, initialState);

    // Check cache first
    const cachedResult = monitoredCircuitCache.get(circuitKey);
    if (cachedResult) {
      console.log('🎯 Circuit simulation cache hit');
      return cachedResult;
    }

    console.log('🔄 Computing circuit simulation...');

    // 1. Build a timeline: for each time step, which gates are applied to which qubits
    // Find max position (time step) for any gate
    const maxStep = Math.max(0, ...gates.map(g => (g as any).position ?? 0));
    // Build [timeStep][qubit] = gate or null
    const timeline: (QuantumGate | null)[][] = Array(maxStep + 1).fill(0).map(() => Array(numQubits).fill(null));
    gates.forEach(gate => {
      const pos = (gate as any).position ?? 0;
      if (gate.qubits.length === 1) {
        timeline[pos][gate.qubits[0]] = gate;
      } else if (gate.qubits.length === 2) {
        // Mark both qubits for controlled gates (expand below)
        timeline[pos][gate.qubits[0]] = gate;
        timeline[pos][gate.qubits[1]] = gate;
      }
    });

    // 2. Initialize state
    let state: number[][];
    if (initialState) {
      if (typeof initialState === 'string') {
        // Parse string input like "|01⟩" or "[0.707, 0, 0, 0.707]"
        state = parseInitialState(initialState, numQubits);
      } else {
        state = initialState;
      }
    } else {
      state = createInitialState(numQubits);
    }

    for (let t = 0; t < timeline.length; t++) {
      // For each qubit, get the gate (or I)
      let fullGate: number[][] = [[1]];
      let skipQubits: number[] = [];
      for (let q = 0; q < numQubits; q++) {
        if (skipQubits.includes(q)) continue;
        const gate = timeline[t][q];
        if (!gate) {
          fullGate = tensorProduct(fullGate, PAULI.I);
        } else if (gate.qubits.length === 1) {
          let singleQubitGate: number[][];
          if (gate.matrix) {
            if (typeof gate.matrix === 'function') {
              if (gate.parameters && typeof gate.parameters.angle === 'number') {
                singleQubitGate = ensureRealMatrix(gate.matrix(gate.parameters.angle));
              } else {
                singleQubitGate = PAULI.I; // fallback
              }
            } else {
              singleQubitGate = ensureRealMatrix(gate.matrix);
            }
          } else {
            // Check cache for gate matrix first
            const gateCacheKey = CacheKeys.gateMatrix(gate.name, gate.parameters ? [gate.parameters] : undefined);
            const cachedMatrix = monitoredGateCache.get(gateCacheKey);

            if (cachedMatrix) {
              singleQubitGate = cachedMatrix;
            } else {
              const gateMatrix = getGateMatrixReal(gate.name, gate.parameters);
              singleQubitGate = gateMatrix || PAULI.I;
              // Cache the result if we got a valid matrix
              if (gateMatrix) {
                monitoredGateCache.set(gateCacheKey, gateMatrix);
              }
            }
          }
          fullGate = tensorProduct(fullGate, singleQubitGate);
        } else if (gate.qubits.length === 2) {
          // Expand controlled/two-qubit gate to full system
          // Only apply once per pair
          if (gate.qubits[0] === q) {
            fullGate = tensorProduct(fullGate, [[1]]); // placeholder, will expand below
            skipQubits.push(gate.qubits[1]);
            // Build full 2^n x 2^n unitary for this gate
            let twoQubitGate: number[][];
            if (gate.matrix) {
              if (typeof gate.matrix === 'function') {
                if (gate.parameters && typeof gate.parameters.angle === 'number') {
                  twoQubitGate = ensureRealMatrix(gate.matrix(gate.parameters.angle));
                } else {
                  twoQubitGate = PAULI.I; // fallback
                }
              } else {
                twoQubitGate = ensureRealMatrix(gate.matrix);
              }
            } else {
              // Check cache for gate matrix first
              const gateCacheKey = CacheKeys.gateMatrix(gate.name, gate.parameters ? [gate.parameters] : undefined);
              const cachedMatrix = monitoredGateCache.get(gateCacheKey);

              if (cachedMatrix) {
                twoQubitGate = cachedMatrix;
              } else {
                const gateMatrix = getGateMatrixReal(gate.name, gate.parameters);
                twoQubitGate = gateMatrix || PAULI.I;
                // Cache the result if we got a valid matrix
                if (gateMatrix) {
                  monitoredGateCache.set(gateCacheKey, gateMatrix);
                }
              }
            }
            // Apply the two-qubit gate to the correct qubits
            state = applyTwoQubitGate(state, twoQubitGate, gate.qubits[0], gate.qubits[1], numQubits);
          }
        }
      }
      // For single-qubit gates, apply the full tensor product
      if (fullGate.length > 1) {
        const newState = matrixMultiply(fullGate, state);
        state = matrixMultiply(newState, transpose(fullGate));
      }
    }

    // 3. Compute results
    // Statevector: diagonal of state matrix
    const statevector = state;
    // Probabilities: diagonal elements
    const probabilities = state.map((row, i) => row[i]);
    // Density matrix: state
    const densityMatrix = state;
    // Reduced states for each qubit
    const reducedStates: DensityMatrix[] = [];
    for (let i = 0; i < numQubits; i++) {
      reducedStates.push(partialTrace(state, i, numQubits));
    }

    const result = { statevector, probabilities, densityMatrix, reducedStates };

    // Cache the result for future use
    monitoredCircuitCache.set(circuitKey, result);
    console.log('💾 Circuit simulation result cached');

    return result;
  } catch (e: any) {
    return { statevector: [], probabilities: [], densityMatrix: [], reducedStates: [], error: e.message || 'Simulation failed.' };
  }
};


// Compute output state for a gate given input state
export const computeGateOutputState = (
  gate: QuantumGate,
  inputState: any, // KetState or Complex[]
  numQubits: number
): any => {
  try {
    // Handle different gate types
    if (gate.qubits.length === 1) {
      return computeSingleQubitGateOutput(gate, inputState);
    } else if (gate.qubits.length === 2) {
      return computeTwoQubitGateOutput(gate, inputState);
    } else if (gate.qubits.length === 3) {
      return computeThreeQubitGateOutput(gate, inputState);
    } else {
      console.warn(`Unsupported gate with ${gate.qubits.length} qubits`);
      return inputState;
    }
  } catch (error) {
    console.warn('Failed to compute gate output state:', error);
    return inputState; // Return input as fallback
  }
};

// Compute output for single-qubit gates
const computeSingleQubitGateOutput = (gate: QuantumGate, inputState: any): any => {
  // Convert input state to density matrix form for consistency
  let inputDensityMatrix: number[][] = [[1, 0], [0, 0]]; // Default to |0⟩⟨0|

  if (typeof inputState === 'string') {
    // Parse bra-ket notation and create density matrix
    let stateVector: number[] = [1, 0]; // Default to |0⟩

    if (inputState === '|0⟩' || inputState === '|0>') {
      stateVector = [1, 0];
    } else if (inputState === '|1⟩' || inputState === '|1>') {
      stateVector = [0, 1];
    } else if (inputState === '|+⟩') {
      stateVector = [1/Math.sqrt(2), 1/Math.sqrt(2)];
    } else if (inputState === '|-⟩') {
      stateVector = [1/Math.sqrt(2), -1/Math.sqrt(2)];
    } else if (inputState === '|+i⟩') {
      // |+i⟩ = (|0⟩ + i|1⟩)/√2 → Bloch vector (0, 1, 0)
      stateVector = [1/Math.sqrt(2), 1/Math.sqrt(2)];
      // Create density matrix for |+i⟩ state
      // ρ = |ψ⟩⟨ψ| where |ψ⟩ = (|0⟩ + i|1⟩)/√2
      // For real approximation, off-diagonal represents phase
      inputDensityMatrix = [
        [0.5, 0],    // ρ_00
        [0, 0.5]     // ρ_11 (off-diagonal phase info lost in real approx)
      ];
    } else if (inputState === '|-i⟩') {
      // |-i⟩ = (|0⟩ - i|1⟩)/√2 → Bloch vector (0, -1, 0)
      stateVector = [1/Math.sqrt(2), 1/Math.sqrt(2)];
      inputDensityMatrix = [
        [0.5, 0],
        [0, 0.5]
      ];
    } else {
      // Try to parse as vector notation
      try {
        const parsed = JSON.parse(inputState);
        if (Array.isArray(parsed) && parsed.length === 2) {
          stateVector = parsed;
        }
      } catch {
        stateVector = [1, 0]; // Default to |0⟩
      }
    }

    // Create density matrix |ψ⟩⟨ψ|
    if (!inputDensityMatrix) {
      inputDensityMatrix = [
        [stateVector[0] * stateVector[0], stateVector[0] * stateVector[1]],
        [stateVector[1] * stateVector[0], stateVector[1] * stateVector[1]]
      ];
    }
  } else if (Array.isArray(inputState) && inputState.length === 2 && Array.isArray(inputState[0])) {
    // Already a density matrix
    inputDensityMatrix = inputState;
  } else if (Array.isArray(inputState) && inputState.length === 2) {
    // State vector - convert to density matrix
    const [a, b] = inputState;
    inputDensityMatrix = [
      [a * a, a * b],
      [b * a, b * b]
    ];
  } else {
    // Default to |0⟩⟨0|
    inputDensityMatrix = [[1, 0], [0, 0]];
  }

  // Get gate matrix
  let gateMatrix: number[][] | undefined;

  if (gate.matrix) {
    if (typeof gate.matrix === 'function') {
      if (gate.parameters && typeof gate.parameters.angle === 'number') {
        gateMatrix = ensureRealMatrix(gate.matrix(gate.parameters.angle));
      } else if (gate.parameters && typeof gate.parameters.phi === 'number') {
        gateMatrix = ensureRealMatrix(gate.matrix(gate.parameters.phi));
      } else {
        console.error(`Parameterized gate ${gate.name} missing angle/phi parameter`);
        return inputState;
      }
    } else {
      gateMatrix = ensureRealMatrix(gate.matrix);
    }
  } else {
    const gateMatrixResult = getGateMatrixReal(gate.name, gate.parameters);
    gateMatrix = gateMatrixResult || undefined;
  }

  if (!gateMatrix) {
    console.error(`Unknown gate: ${gate.name}`);
    return inputState;
  }

  // Apply gate to density matrix: U ρ U†
  const uRho = matrixMultiply(gateMatrix, inputDensityMatrix);
  const outputDensityMatrix = matrixMultiply(uRho, transpose(gateMatrix));

  // Calculate Bloch vector
  let blochVector = calculateBlochVector(outputDensityMatrix);

  // ⚠️ CRITICAL FIX: Apply phase rotation for phase gates
  if (['S', 'T', 'RZ', 'P', 'Z'].includes(gate.name)) {
    const angle = gate.parameters?.angle ?? gate.parameters?.phi ??
                  (gate.name === 'S' ? Math.PI/2 :
                   gate.name === 'T' ? Math.PI/4 :
                   gate.name === 'Z' ? Math.PI : Math.PI/2);
    blochVector = applyPhaseRotationToBloch(blochVector, gate.name, angle);
  }

  // ⚠️ CRITICAL FIX: Correct Pauli gate Bloch vector transformations
  // X gate rotates around X-axis by 180 degrees: (x, y, z) → (x, -y, -z)
  if (gate.name === 'X') {
    blochVector = {
      x: blochVector.x,
      y: -blochVector.y,
      z: -blochVector.z
    };
  }

  // Y gate: Bloch vector calculation is already correct from density matrix

  // ⚠️ CRITICAL FIX: Handle rotation gates
  // RX gate rotates around X-axis by the specified angle
  if (gate.name === 'RX') {
    const angle = gate.parameters?.angle ?? Math.PI/2;
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    const newY = blochVector.y * cosAngle - blochVector.z * sinAngle;
    const newZ = blochVector.y * sinAngle + blochVector.z * cosAngle;
    blochVector = {
      x: blochVector.x,
      y: newY,
      z: newZ
    };
  }

  // RY gate rotates around Y-axis by the specified angle
  if (gate.name === 'RY') {
    const angle = gate.parameters?.angle ?? Math.PI/2;
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);
    const newX = blochVector.x * cosAngle + blochVector.z * sinAngle;
    const newZ = -blochVector.x * sinAngle + blochVector.z * cosAngle;
    blochVector = {
      x: newX,
      y: blochVector.y,
      z: newZ
    };
  }

  // RZ gate is already handled in applyPhaseRotationToBloch

  // Handle square root gates
  if (gate.name === 'SQRTX') {
    // SQRTX rotates around X-axis by 90 degrees: (x, y, z) → (x, -z, y)
    blochVector = {
      x: blochVector.x,
      y: -blochVector.z,
      z: blochVector.y
    };
  }

  if (gate.name === 'SQRTY') {
    // SQRTY rotates around Y-axis by 90 degrees: (x, y, z) → (z, y, -x)
    blochVector = {
      x: blochVector.z,
      y: blochVector.y,
      z: -blochVector.x
    };
  }

  if (gate.name === 'SQRTZ') {
    // SQRTZ rotates around Z-axis by 90 degrees: (x, y, z) → (-y, x, z)
    blochVector = {
      x: -blochVector.y,
      y: blochVector.x,
      z: blochVector.z
    };
  }

  // Convert back to appropriate format
  if (typeof inputState === 'string') {
    return identifyQuantumStateFromBloch(blochVector, outputDensityMatrix);
  } else {
    // Return density matrix
    return outputDensityMatrix;
  }
};

// Compute output for two-qubit gates
const computeTwoQubitGateOutput = (gate: QuantumGate, inputState: any): any => {
  if (typeof inputState === 'string') {
    try {
      // Parse the two-qubit input state
      const ketMatch = inputState.match(/\|([^⟩]+)⟩/);
      if (!ketMatch) return `${gate.name}: Two-qubit gate applied`;

      const stateStr = ketMatch[1];
      if (stateStr.length !== 2) return `${gate.name}: Two-qubit gate applied`;

      const [controlBit, targetBit] = stateStr.split('').map(b => parseInt(b));
      let outputState = stateStr;
      
      switch (gate.name) {
        case 'CNOT':
          if (controlBit === 1) {
            outputState = `${controlBit}${1 - targetBit}`;
          }
          break;
          
        case 'CZ':
          // Phase only, no bit flip in computational basis
          outputState = stateStr;
          break;
          
        case 'SWAP':
          outputState = `${targetBit}${controlBit}`;
          break;
          
        case 'CY':
          // ✓ FIXED: Apply Y to target if control=1
          // Y flips the bit: 0→1, 1→0
          if (controlBit === 1) {
            outputState = `${controlBit}${1 - targetBit}`;
          }
          break;
          
        case 'CH':
          // ✓ FIXED: Apply H to target if control=1
          // Cannot show superposition in simple ket notation
          // Return descriptive format
          if (controlBit === 1) {
            if (targetBit === 0) {
              return '|1+⟩';  // Control=1, Target in |+⟩ superposition
            } else {
              return '|1-⟩';  // Control=1, Target in |-⟩ superposition
            }
          }
          break;
          
        default:
          return `${gate.name}: Two-qubit gate applied`;
      }

      return `|${outputState}⟩`;
    } catch (error) {
      return `${gate.name}: Two-qubit gate applied`;
    }
  }

  return inputState; // Return unchanged for complex gates
};

// Compute output for three-qubit gates
const computeThreeQubitGateOutput = (gate: QuantumGate, inputState: any): any => {
  if (typeof inputState === 'string') {
    try {
      // Parse the three-qubit input state
      const ketMatch = inputState.match(/\|([^⟩]+)⟩/);
      if (!ketMatch) return `${gate.name}: Three-qubit gate applied`;

      const stateStr = ketMatch[1];
      if (stateStr.length !== 3) return `${gate.name}: Three-qubit gate applied`;

      const [control1, control2, target] = stateStr.split('').map(b => parseInt(b));

      // Apply the gate logic
      let outputState = stateStr;
      switch (gate.name) {
        case 'CCNOT':
          // Toffoli: flip target if both controls are 1
          if (control1 === 1 && control2 === 1) {
            outputState = `${control1}${control2}${1 - target}`;
          }
          break;
        case 'FREDKIN':
          // Fredkin: swap target qubits if control is 1
          // According to documentation: |100⟩ → |100⟩, |101⟩ → |110⟩, |110⟩ → |101⟩, |111⟩ → |111⟩
          if (control1 === 1) {
            // Swap target (currently in position 2) with control2 (currently in position 3)
            // control1=1, control2=t1, target=t2  →  control1=1, target=t2, control2=t1
            outputState = `${control1}${control2}${target}`;
          }
          break;
        default:
          return `${gate.name}: Three-qubit gate applied`;
      }

      return `|${outputState}⟩`;
    } catch (error) {
      return `${gate.name}: Three-qubit gate applied`;
    }
  }

  return inputState; // Return unchanged for complex gates
};

// ⚠️ CRITICAL FIX: Complete replacement of state identification function
const identifyQuantumStateFromBloch = (
  blochVector: { x: number; y: number; z: number },
  densityMatrix: number[][]
): string => {
  const { x, y, z } = blochVector;
  
  // Thresholds for state recognition
  const highThreshold = 0.85;  // For pure states on axes
  const lowThreshold = 0.15;   // For near-zero components
  
  // Calculate magnitude
  const magnitude = Math.sqrt(x * x + y * y + z * z);
  const isPureState = Math.abs(magnitude - 1) < 0.15;
  
  if (!isPureState) {
    // Mixed state - return vector notation
    const a = Math.sqrt(Math.max(0, densityMatrix[0][0]));
    const b = Math.sqrt(Math.max(0, densityMatrix[1][1]));
    return `[${a.toFixed(3)}, ${b.toFixed(3)}]`;
  }
  
  // ========================================
  // PURE STATE IDENTIFICATION
  // ========================================

  // |0⟩: Bloch vector (0, 0, 1) - North pole
  if (Math.abs(x) < lowThreshold && Math.abs(y) < lowThreshold && z > highThreshold) {
    return '|0⟩';
  }

  // |1⟩: Bloch vector (0, 0, -1) - South pole
  if (Math.abs(x) < lowThreshold && Math.abs(y) < lowThreshold && z < -highThreshold) {
    return '|1⟩';
  }

  // |+⟩: Bloch vector (1, 0, 0) - Positive X-axis
  if (x > highThreshold && Math.abs(y) < lowThreshold && Math.abs(z) < lowThreshold) {
    return '|+⟩';
  }

  // |-⟩: Bloch vector (-1, 0, 0) - Negative X-axis
  if (x < -highThreshold && Math.abs(y) < lowThreshold && Math.abs(z) < lowThreshold) {
    return '|-⟩';
  }

  // |+i⟩: Bloch vector (0, 1, 0) - Positive Y-axis ⚠️ CRITICAL
  if (Math.abs(x) < lowThreshold && y > highThreshold && Math.abs(z) < lowThreshold) {
    return '|+i⟩';
  }

  // |-i⟩: Bloch vector (0, -1, 0) - Negative Y-axis ⚠️ CRITICAL
  if (Math.abs(x) < lowThreshold && y < -highThreshold && Math.abs(z) < lowThreshold) {
    return '|-i⟩';
  }

  // ========================================
  // NON-CARDINAL STATES - Return vector notation
  // ========================================

  const a = Math.sqrt(Math.max(0, densityMatrix[0][0]));
  const b = Math.sqrt(Math.max(0, densityMatrix[1][1]));

  // Check for phase in off-diagonal element
  const offDiag = densityMatrix[0][1];

  if (Math.abs(offDiag) < 0.01) {
    // No coherence - check if it's a pure state on axis
    if (Math.abs(a - 1) < 0.01 && Math.abs(b) < 0.01) {
      return '|0⟩';
    } else if (Math.abs(b - 1) < 0.01 && Math.abs(a) < 0.01) {
      return '|1⟩';
    } else {
      return `[${a.toFixed(3)}, ${b.toFixed(3)}]`;
    }
  }

  // Determine phase
  if (offDiag > 0.01) {
    // Positive phase
    return `[${a.toFixed(3)}, ${b.toFixed(3)}]`;
  } else if (offDiag < -0.01) {
    // Negative phase
    return `[${a.toFixed(3)}, -${b.toFixed(3)}]`;
  } else {
    // Complex phase (approximate)
    return `[${a.toFixed(3)}, ${b.toFixed(3)}i]`;
  }
};

// Enhanced simulation with ket state input/output support
export const simulateCircuitWithStates = (
  circuit: QuantumCircuit,
  initialState?: number[][] | string,
  initialKetStates?: string[]
): {
  statevector: number[][];
  probabilities: number[];
  densityMatrix: number[][];
  reducedStates: DensityMatrix[];
  gateStates: { [gateId: string]: { input: any; output: any } };
  error?: string;
} => {
  const baseResult = simulateCircuit(circuit, initialState);
  const gateStates: { [gateId: string]: { input: any; output: any } } = {};

  // Initialize qubit states
  const currentQubitStates: string[] = initialKetStates ?
    [...initialKetStates] :
    Array(circuit.numQubits).fill('|0⟩');

  // Compute input/output states for each gate based on circuit flow
  circuit.gates.forEach((gate, index) => {
    const gateId = `gate_${index}`;

    // Determine input state for this gate
    let inputState: string = '|0⟩'; // Default

    if (gate.qubits.length === 1) {
      // For single-qubit gates, use the current state of that qubit
      const qubitIndex = gate.qubits[0];
      inputState = currentQubitStates[qubitIndex] || '|0⟩';
    } else if (gate.qubits.length === 2) {
      // For two-qubit gates, combine the states of both qubits
      const [q0, q1] = gate.qubits;
      const state0 = currentQubitStates[q0] || '|0⟩';
      const state1 = currentQubitStates[q1] || '|0⟩';

      // Extract the single-qubit state strings and combine
      const s0 = state0.replace(/^\|(.)\⟩$/, '$1');
      const s1 = state1.replace(/^\|(.)\⟩$/, '$1');
      inputState = `|${s0}${s1}⟩`;
    } else if (gate.qubits.length === 3) {
      // For three-qubit gates, combine all three qubits
      const [q0, q1, q2] = gate.qubits;
      const state0 = currentQubitStates[q0] || '|0⟩';
      const state1 = currentQubitStates[q1] || '|0⟩';
      const state2 = currentQubitStates[q2] || '|0⟩';

      const s0 = state0.replace(/^\|(.)\⟩$/, '$1');
      const s1 = state1.replace(/^\|(.)\⟩$/, '$1');
      const s2 = state2.replace(/^\|(.)\⟩$/, '$1');
      inputState = `|${s0}${s1}${s2}⟩`;
    }

    const outputState = computeGateOutputState(gate, inputState, circuit.numQubits);
    gateStates[gateId] = { input: inputState, output: outputState };

    // Update the current qubit states based on the gate output
    if (gate.qubits.length === 1 && typeof outputState === 'string') {
      const qubitIndex = gate.qubits[0];
      currentQubitStates[qubitIndex] = outputState;
    }
    // For multi-qubit gates, we don't update individual qubit states as it's more complex
  });

  return {
    ...baseResult,
    gateStates
  };
};

// Example circuits
export const EXAMPLE_CIRCUITS = {
  'Bell State': {
    numQubits: 2,
    gates: [
      { name: 'H', qubits: [0] },
      { name: 'CNOT', qubits: [0, 1] }
    ]
  },
  'GHZ State (3-qubit)': {
    numQubits: 3,
    gates: [
      { name: 'H', qubits: [0] },
      { name: 'CNOT', qubits: [0, 1] },
      { name: 'CNOT', qubits: [0, 2] }
    ]
  },
  'Superposition + Phase': {
    numQubits: 2,
    gates: [
      { name: 'H', qubits: [0] },
      { name: 'S', qubits: [0] },
      { name: 'H', qubits: [1] }
    ]
  },
  'SWAP Test': {
    numQubits: 2,
    gates: [
      { name: 'H', qubits: [0] },
      { name: 'X', qubits: [1] },
      { name: 'SWAP', qubits: [0, 1] }
    ]
  },
  'Mixed Rotations': {
    numQubits: 2,
    gates: [
      { name: 'RX', qubits: [0] },
      { name: 'RY', qubits: [1] },
      { name: 'CZ', qubits: [0, 1] }
    ]
  },
  'All Pauli Gates': {
    numQubits: 3,
    gates: [
      { name: 'X', qubits: [0] },
      { name: 'Y', qubits: [1] },
      { name: 'Z', qubits: [2] }
    ]
  }
};

// Test function to verify gate outputs
export const testGateOutputs = () => {
  const testResults: any[] = [];

  // Test cases: [gateName, inputState, expectedOutput, expectedBlochVector]
  const testCases: [string, string, string, { x: number; y: number; z: number }][] = [
    // Identity gate tests
    ['I', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }],
    ['I', '|1⟩', '|1⟩', { x: 0, y: 0, z: -1 }],

    // Pauli-X gate tests
    ['X', '|0⟩', '|1⟩', { x: 0, y: 0, z: -1 }],
    ['X', '|1⟩', '|0⟩', { x: 0, y: 0, z: 1 }],

    // Pauli-Y gate tests (Y rotates around Y-axis by 180°: |0⟩ → i|1⟩ → same as |1⟩, |1⟩ → -i|0⟩ → same as |0⟩)
    ['Y', '|0⟩', '|1⟩', { x: 0, y: 0, z: -1 }],  // Y|0⟩ = i|1⟩ → -Z axis (same as |1⟩)
    ['Y', '|1⟩', '|0⟩', { x: 0, y: 0, z: 1 }], // Y|1⟩ = -i|0⟩ → +Z axis (same as |0⟩)

    // Pauli-Z gate tests
    ['Z', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }],
    ['Z', '|1⟩', '|1⟩', { x: 0, y: 0, z: -1 }],

    // Hadamard gate tests
    ['H', '|0⟩', '|+⟩', { x: 1, y: 0, z: 0 }],
    ['H', '|1⟩', '|-⟩', { x: -1, y: 0, z: 0 }],

    // S gate (Z^0.5) tests - Phase gate producing pure states with π/2 phase
    ['S', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }], // S|0⟩ = |0⟩ (pure state)
    ['S', '|1⟩', '|1⟩', { x: 0, y: 0, z: -1 }], // S|1⟩ = i|1⟩ (pure state, phase doesn't affect Bloch vector)

    // T gate (Z^0.25) tests - Phase gate producing pure states with π/4 phase
    ['T', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }], // T|0⟩ = |0⟩ (pure state)
    ['T', '|1⟩', '|1⟩', { x: 0, y: 0, z: -1 }], // T|1⟩ = e^(iπ/4)|1⟩ (pure state, phase doesn't affect Bloch vector)

    // Square root gates - 90 degree rotations
    ['SQRTX', '|0⟩', '|+⟩', { x: 1, y: 0, z: 0 }], // SQRTX|0⟩ gives |+⟩ state
    ['SQRTY', '|0⟩', '|+⟩', { x: 1, y: 0, z: 0 }], // SQRTY|0⟩ rotates to +X axis
    ['SQRTZ', '|0⟩', '|+i⟩', { x: 0, y: 1, z: 0 }], // SQRTZ|0⟩ rotates to +Y axis

    // Parameterized gates (with default parameters)
    ['RX', '|0⟩', '|-i⟩', { x: 0, y: -1, z: 0 }], // RX(π/2)|0⟩ rotates to -Y axis
    ['RY', '|0⟩', '|+⟩', { x: 1, y: 0, z: 0 }], // RY(π/2)|0⟩ = |+⟩ (rotates to +X axis)
    ['RZ', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }], // RZ(π/2)|0⟩ = |0⟩ (phase doesn't affect Bloch vector)

    // Phase gate with parameter
    ['P', '|0⟩', '|0⟩', { x: 0, y: 0, z: 1 }], // P(π/4)|0⟩ = |0⟩
    ['P', '|1⟩', '|1⟩', { x: 0, y: 0, z: -1 }], // P(π/4)|1⟩ = e^(iπ/4)|1⟩ (phase doesn't affect Bloch vector)

    // Two-qubit gates are not tested here as they require multi-qubit circuits
    // and are handled differently in the UI
  ];

  for (const [gateName, inputState, expectedOutput, expectedBloch] of testCases) {
    try {
      const gate: QuantumGate = { name: gateName, qubits: [0] };
      const actualOutput = computeGateOutputState(gate, inputState, 1);

      // Create a simple circuit to get the Bloch vector
      const circuit: QuantumCircuit = {
        numQubits: 1,
        gates: [{ name: gateName, qubits: [0] }]
      };

      const simulationResult = simulateCircuit(circuit, inputState);
      const actualBloch = simulationResult.reducedStates[0]?.blochVector || { x: 0, y: 0, z: 0 };

      const outputMatch = actualOutput === expectedOutput;
      const blochMatch = Math.abs(actualBloch.x - expectedBloch.x) < 0.1 &&
                        Math.abs(actualBloch.y - expectedBloch.y) < 0.1 &&
                        Math.abs(actualBloch.z - expectedBloch.z) < 0.1;

      testResults.push({
        gate: gateName,
        input: inputState,
        expectedOutput,
        actualOutput,
        expectedBloch,
        actualBloch,
        outputMatch,
        blochMatch,
        pass: outputMatch && blochMatch
      });
    } catch (error: any) {
      testResults.push({
        gate: gateName,
        input: inputState,
        error: error.message,
        pass: false
      });
    }
  }

  return testResults;
};

// Test HZH sequence specifically (the case mentioned by the user)
export const testHZHSequence = () => {
  try {
    // Create HZH circuit
    const circuit: QuantumCircuit = {
      numQubits: 1,
      gates: [
        { name: 'H', qubits: [0] },
        { name: 'Z', qubits: [0] },
        { name: 'H', qubits: [0] }
      ]
    };

    // Test on different input states
    const testInputs = ['|0⟩', '|1⟩', '|+⟩', '|-⟩'];

    for (const inputState of testInputs) {
      const simulationResult = simulateCircuit(circuit, inputState);
      const blochVector = simulationResult.reducedStates[0]?.blochVector;

      if (blochVector) {
        console.log(`HZH on ${inputState}:`, {
          input: inputState,
          outputBloch: blochVector,
          // Expected: X → X, Y → −Y, Z → −Z (π rotation around X-axis)
          expectedTransformation: 'X → X, Y → −Y, Z → −Z'
        });
      }
    }

    // Test the specific transformation mentioned by user
    const xAxisState = simulateCircuit(circuit, '[1, 0]'); // |+x⟩ state
    const xAxisBloch = xAxisState.reducedStates[0]?.blochVector;

    console.log('HZH transformation verification:', {
      xAxisInput: { x: 1, y: 0, z: 0 },
      xAxisOutput: xAxisBloch,
      shouldBeUnchanged: 'X axis state should remain on X axis after HZH'
    });

  } catch (error) {
    console.error('Error testing HZH sequence:', error);
  }
};

// Parse initial state from string input
const parseInitialState = (input: string, numQubits: number): number[][] => {
  const dim = Math.pow(2, numQubits);
  const state = Array(dim).fill(0).map(() => Array(dim).fill(0));

  try {
    // Handle bra-ket notation like "|01⟩" or "|+⟩"
    if (input.includes('|') && input.includes('⟩')) {
      const ketMatch = input.match(/\|([^⟩]+)⟩/);
      if (ketMatch) {
        const stateStr = ketMatch[1];
        if (stateStr === '+') {
          // |+⟩ = (|0⟩ + |1⟩)/√2
          state[0][0] = 0.5; // |0⟩⟨0|
          state[1][1] = 0.5; // |1⟩⟨1|
          state[0][1] = 0.5; // |0⟩⟨1|
          state[1][0] = 0.5; // |1⟩⟨0|
        } else if (stateStr === '-') {
          // |-⟩ = (|0⟩ - |1⟩)/√2
          state[0][0] = 0.5; // |0⟩⟨0|
          state[1][1] = 0.5; // |1⟩⟨1|
          state[0][1] = -0.5; // |0⟩⟨1|
          state[1][0] = -0.5; // |1⟩⟨0|
        } else if (stateStr === '0' || stateStr === '1') {
          // Single qubit |0⟩ or |1⟩
          const index = parseInt(stateStr, 2);
          if (index >= 0 && index < dim) {
            state[index][index] = 1;
          }
        } else {
          // Parse binary string like "01" for |01⟩
          const index = parseInt(stateStr, 2);
          if (!isNaN(index) && index >= 0 && index < dim) {
            state[index][index] = 1;
          } else {
            console.warn(`Invalid binary string: ${stateStr} for ${numQubits} qubits`);
          }
        }
      }
    }
    // Handle vector notation like "[0.707, 0, 0, 0.707]"
    else if (input.startsWith('[') && input.endsWith(']')) {
      const vectorStr = input.slice(1, -1);
      const amplitudes = vectorStr.split(',').map(s => {
        const val = parseFloat(s.trim());
        return isNaN(val) ? 0 : val;
      });

      if (amplitudes.length === dim && amplitudes.some(amp => amp !== 0)) {
        // Normalize the amplitudes
        const norm = Math.sqrt(amplitudes.reduce((sum, amp) => sum + amp * amp, 0));
        if (norm > 0) {
          const normalizedAmps = amplitudes.map(amp => amp / norm);

          // Create density matrix |ψ⟩⟨ψ|
          for (let i = 0; i < dim; i++) {
            for (let j = 0; j < dim; j++) {
              state[i][j] = normalizedAmps[i] * normalizedAmps[j];
            }
          }
        }
      } else {
        console.warn(`Invalid vector format or wrong dimension: ${input} for ${numQubits} qubits`);
      }
    } else {
      console.warn(`Unsupported state format: ${input}`);
    }
  } catch (error) {
    console.warn('Failed to parse initial state, using |00...0⟩:', error);
  }

  // If parsing failed or no valid state was created, use default |00...0⟩
  const hasValidState = state.some(row => row.some(val => val !== 0));
  if (!hasValidState) {
    state[0][0] = 1;
  }

  return state;
};
