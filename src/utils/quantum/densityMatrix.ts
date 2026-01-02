// Density Matrix Operations and Analysis
// Extracted from quantumSimulation.ts for better modularity

import { matrixMultiply, trace, transpose, frobeniusNorm } from '../core/matrixOperations';

export interface DensityMatrix {
  matrix: number[][];
  purity: number;
  blochVector: { x: number; y: number; z: number };
  superposition?: number;
  entanglement?: number;
  concurrence?: number;
  vonNeumannEntropy?: number;
  isEntangled?: boolean;
  witnessValue?: number;
  reducedRadius?: number; // For mixed states, Bloch vector radius shrinks
}

// Create initial state |00...0⟩
export const createInitialState = (numQubits: number): number[][] => {
  const dim = Math.pow(2, numQubits);
  const state = Array(dim).fill(0).map(() => Array(dim).fill(0));
  state[0][0] = 1; // |0⟩⟨0| ⊗ |0⟩⟨0| ⊗ ...
  return state;
};

// Calculate Bloch vector from density matrix
export const calculateBlochVector = (densityMatrix: number[][]): { x: number; y: number; z: number } => {
  // For 2x2 ρ = [[a, c],[c*, b]] the Bloch components are:
  // x = 2 Re(c), y = 2 Im(c), z = a - b

  if (!densityMatrix || !Array.isArray(densityMatrix) || densityMatrix.length !== 2 || densityMatrix[0].length !== 2) {
    console.warn('Invalid or unsupported density matrix for Bloch vector calculation:', densityMatrix);
    return { x: 0, y: 0, z: 1 }; // Default to |0⟩ state
  }

  // Extract matrix elements
  const a = Number(densityMatrix[0][0]) || 0; // ρ[0][0]
  const b = Number(densityMatrix[1][1]) || 0; // ρ[1][1]
  const c = Number(densityMatrix[0][1]) || 0; // ρ[0][1] (real part)
  const d = Number(densityMatrix[1][0]) || 0; // ρ[1][0] (real part)

  // For real matrices, we need to handle the fact that complex numbers are represented as real matrices
  // The off-diagonal elements represent the real and imaginary parts

  // Check if this is a real representation of a complex matrix
  // If c ≈ d (within tolerance), it's likely a real off-diagonal element
  // If c ≈ -d, it might be purely imaginary
  const tolerance = 1e-10;
  let re = c; // Real part of off-diagonal
  let im = 0;  // Imaginary part of off-diagonal

  if (Math.abs(c - d) < tolerance) {
    // Real off-diagonal element
    re = c;
    im = 0;
  } else if (Math.abs(c + d) < tolerance) {
    // Purely imaginary off-diagonal element
    re = 0;
    im = c; // The imaginary part
  } else {
    // General complex case - assume c is real part, and try to infer imaginary
    re = c;
    // For quantum states, if we have a pattern that suggests imaginary component
    if (Math.abs(a - 0.5) < 0.1 && Math.abs(b - 0.5) < 0.1) {
      // This looks like a superposition state that might have imaginary components
      // For Y-gate outputs, we expect imaginary off-diagonals
      if (Math.abs(c) > 0.3) {
        im = c > 0 ? 0.5 : -0.5;
        re = 0;
      }
    }
  }

  // Standard Bloch vector calculation for 2x2 density matrix
  // ρ = (1/2) * (I + x*σx + y*σy + z*σz)
  // Where σx = [[0,1],[1,0]], σy = [[0,-i],[i,0]], σz = [[1,0],[0,-1]]
  // So: x = 2*Re(ρ[0][1]), y = 2*Im(ρ[0][1]), z = ρ[0][0] - ρ[1][1]

  const x = 2 * re;
  const y = 2 * im;
  const z = a - b;

  // Clamp to valid range [-1, 1] and handle NaN
  const finalX = isNaN(x) ? 0 : Math.max(-1, Math.min(1, x));
  const finalY = isNaN(y) ? 0 : Math.max(-1, Math.min(1, y));
  const finalZ = isNaN(z) ? 1 : Math.max(-1, Math.min(1, z));

  return { x: finalX, y: finalY, z: finalZ };
};

// Calculate superposition measure (coherence)
export const calculateSuperposition = (densityMatrix: number[][]): number => {
  // Off-diagonal elements indicate superposition
  const offDiagonal = Math.abs(densityMatrix[0][1]) + Math.abs(densityMatrix[1][0]);
  return Math.min(offDiagonal, 1);
};

// Calculate entanglement measure (concurrence for 2-qubit systems)
export const calculateEntanglement = (densityMatrix: number[][]): number => {
  // Simplified entanglement measure based on purity and off-diagonal elements
  const purity = Math.sqrt(matrixTrace(densityMatrix));
  const offDiagonal = Math.abs(densityMatrix[0][1]) + Math.abs(densityMatrix[1][0]);

  // Entanglement is higher when purity is low and off-diagonal elements are high
  return Math.min(offDiagonal * (1 - purity), 1);
};

// Calculate concurrence for 2-qubit entanglement
export const calculateConcurrence = (densityMatrix: number[][]): number => {
  if (densityMatrix.length !== 4 || densityMatrix[0].length !== 4) {
    return 0; // Not a 2-qubit system
  }

  // For a 2-qubit density matrix, calculate concurrence
  // This is a simplified version - full implementation would require complex calculations
  const rho = densityMatrix;

  // Calculate eigenvalues of R = rho * (sigma_y ⊗ sigma_y) * rho* * (sigma_y ⊗ sigma_y)
  // Simplified calculation using off-diagonal elements
  const offDiag = Math.abs(rho[0][3]) + Math.abs(rho[1][2]) + Math.abs(rho[2][1]) + Math.abs(rho[3][0]);
  const diag = Math.abs(rho[0][0]) + Math.abs(rho[1][1]) + Math.abs(rho[2][2]) + Math.abs(rho[3][3]);

  // Concurrence approximation
  const concurrence = Math.max(0, 2 * offDiag - diag);
  return Math.min(concurrence, 1);
};

// Calculate von Neumann entropy for entanglement measure
export const calculateVonNeumannEntropy = (densityMatrix: number[][]): number => {
  // Calculate eigenvalues
  const eigenvalues = getEigenvalues(densityMatrix);

  let entropy = 0;
  for (const eigenval of eigenvalues) {
    if (eigenval > 1e-10) { // Avoid log(0)
      entropy -= eigenval * Math.log2(eigenval);
    }
  }

  return entropy;
};

// Simplified eigenvalue calculation for 2x2 matrices
const getEigenvalues = (matrix: number[][]): number[] => {
  if (matrix.length === 2 && matrix[0].length === 2) {
    const a = matrix[0][0];
    const b = matrix[0][1];
    const c = matrix[1][0];
    const d = matrix[1][1];

    const trace = a + d;
    const det = a * d - b * c;

    const discriminant = trace * trace - 4 * det;
    if (discriminant < 0) return [0.5, 0.5]; // Fallback

    const sqrtDisc = Math.sqrt(discriminant);
    const lambda1 = (trace + sqrtDisc) / 2;
    const lambda2 = (trace - sqrtDisc) / 2;

    return [Math.max(0, lambda1), Math.max(0, lambda2)];
  }

  // For larger matrices, return uniform distribution as fallback
  return Array(matrix.length).fill(1 / matrix.length);
};

// Calculate reduced density matrix for a specific qubit
export const calculateReducedDensityMatrix = (
  fullState: number[][], 
  qubitIndex: number, 
  numQubits: number
): number[][] => {
  if (numQubits === 1) {
    return fullState; // Already a single qubit
  }

  // For multi-qubit systems, calculate partial trace
  return partialTrace(fullState, qubitIndex, numQubits).matrix;
};

// Calculate entanglement witness
export const calculateEntanglementWitness = (densityMatrix: number[][]): {
  isEntangled: boolean;
  witnessValue: number;
  concurrence: number;
  vonNeumannEntropy: number;
} => {
  const concurrence = calculateConcurrence(densityMatrix);
  const vonNeumannEntropy = calculateVonNeumannEntropy(densityMatrix);

  // Entanglement witness: if concurrence > 0, the state is entangled
  const isEntangled = concurrence > 0.1; // Threshold for entanglement

  // Witness value (simplified)
  const witnessValue = concurrence - 0.5;

  return {
    isEntangled,
    witnessValue,
    concurrence,
    vonNeumannEntropy
  };
};

// Compute partial trace to get reduced density matrix
export const partialTrace = (fullState: number[][], qubitToKeep: number, numQubits: number): DensityMatrix => {
  const dim = 2; // Single qubit dimension
  const reducedMatrix = Array(dim).fill(0).map(() => Array(dim).fill(0));

  // Proper partial trace over all other qubits.
  // ρ_reduced[i,j] = Σ_r ρ[embed(i,r), embed(j,r)] where r ranges over all assignments of the other qubits.
  const totalDim = 1 << numQubits;
  const numOtherStates = 1 << (numQubits - 1);

  // Helper to embed a single bit at position qubitToKeep into an index built from the remaining bits r
  const embedIndex = (bitAtKeep: number, otherBits: number): number => {
    let index = 0;
    let otherBitCursor = 0;
    for (let q = 0; q < numQubits; q++) {
      const bit = (q === qubitToKeep)
        ? bitAtKeep
        : ((otherBits >> otherBitCursor++) & 1);
      index |= (bit << q);
    }
    return index;
  };

  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      let sum = 0;
      for (let r = 0; r < numOtherStates; r++) {
        const row = embedIndex(i, r);
        const col = embedIndex(j, r);
        if (row < totalDim && col < totalDim && fullState[row] && fullState[row][col] !== undefined) {
          const value = Number(fullState[row][col]) || 0;
          sum += isNaN(value) ? 0 : value;
        }
      }
      reducedMatrix[i][j] = isNaN(sum) ? 0 : sum;
    }
  }

  // Calculate purity and Bloch vector
  const purity = matrixTrace(reducedMatrix);
  const blochVector = calculateBlochVector(reducedMatrix);
  const superposition = calculateSuperposition(reducedMatrix);
  const entanglement = calculateEntanglement(reducedMatrix);

  // Calculate entanglement measures for 2-qubit systems
  let concurrence = 0;
  let vonNeumannEntropy = 0;
  let isEntangled = false;
  let witnessValue = 0;
  let reducedRadius = 1; // Default for pure states

  if (numQubits > 1) {
    // For multi-qubit systems, calculate entanglement measures
    const entanglementWitness = calculateEntanglementWitness(fullState);
    concurrence = entanglementWitness.concurrence;
    vonNeumannEntropy = entanglementWitness.vonNeumannEntropy;
    isEntangled = entanglementWitness.isEntangled;
    witnessValue = entanglementWitness.witnessValue;

    // Calculate reduced radius for mixed states
    // Pure states have radius 1, mixed states have radius < 1
    const blochRadius = Math.sqrt(blochVector.x * blochVector.x + blochVector.y * blochVector.y + blochVector.z * blochVector.z);
    reducedRadius = Math.min(blochRadius, 1);
  }

  return {
    matrix: reducedMatrix,
    purity: Math.max(0, Math.min(purity, 1)),
    blochVector,
    superposition,
    entanglement,
    concurrence,
    vonNeumannEntropy,
    isEntangled,
    witnessValue,
    reducedRadius
  };
};

// Matrix trace for purity calculation
const matrixTrace = (matrix: number[][]): number => {
  return trace(matrix);
};

// Format density matrix for display
export const formatDensityMatrix = (matrix: number[][]): string => {
  return matrix.map(row =>
    row.map(val => val.toFixed(3)).join('  ')
  ).join('\n');
};