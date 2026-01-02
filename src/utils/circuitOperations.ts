/**
 * Circuit Operations Utility
 * Handles quantum circuit creation, validation, and gate operations
 */

export interface QuantumGate {
  name: string;
  matrix: number[][];
  qubits: number[];
  parameters?: number[];
  label?: string;
}

export interface QuantumCircuit {
  numQubits: number;
  gates: QuantumGate[];
  name?: string;
  depth?: number;
}

export interface GateDefinition {
  name: string;
  matrix: number[][];
  qubits: number[];
  parameters?: number[];
  description?: string;
}

// Standard quantum gate matrices
export const STANDARD_GATES: Record<string, number[][]> = {
  // Single qubit gates (real-valued for demo)
  'I': [[1, 0], [0, 1]], // Identity
  'X': [[0, 1], [1, 0]], // Pauli-X (NOT gate)
  'Y': [[0, -1], [1, 0]], // Pauli-Y (simplified)
  'Z': [[1, 0], [0, -1]], // Pauli-Z
  'H': [[1/Math.sqrt(2), 1/Math.sqrt(2)], [1/Math.sqrt(2), -1/Math.sqrt(2)]], // Hadamard
  'S': [[1, 0], [0, 1]], // Phase gate (simplified)
  'T': [[1, 0], [0, 1]], // T gate (simplified)

  // Two-qubit gates
  'CNOT': [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 1],
    [0, 0, 1, 0]
  ],
  'CZ': [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, -1]
  ],
  'SWAP': [
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 1]
  ]
};

export class CircuitOperations {
  /**
   * Create a new empty quantum circuit
   */
  static createCircuit(numQubits: number, name?: string): QuantumCircuit {
    return {
      numQubits,
      gates: [],
      name,
      depth: 0
    };
  }

  /**
   * Add a gate to the circuit
   */
  static addGate(circuit: QuantumCircuit, gate: QuantumGate): void {
    circuit.gates.push(gate);
    circuit.depth = this.calculateDepth(circuit);
  }

  /**
   * Calculate circuit depth
   */
  static calculateDepth(circuit: QuantumCircuit): number {
    if (circuit.gates.length === 0) return 0;
    
    // For now, just return the number of gates
    // TODO: Implement proper depth calculation considering parallel gates
    return circuit.gates.length;
  }

  /**
   * Validate a quantum circuit
   */
  static validateCircuit(circuit: QuantumCircuit): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!Number.isInteger(circuit.numQubits) || circuit.numQubits < 1) {
      errors.push('Circuit must have at least 1 qubit');
    }

    circuit.gates.forEach((gate, index) => {
      if (!gate.name) {
        errors.push(`Gate ${index} is missing name`);
      }

      if (!Array.isArray(gate.qubits) || gate.qubits.length === 0) {
        errors.push(`Gate ${index} is missing qubits`);
      }

      // Check if qubits are in valid range
      gate.qubits.forEach(qubit => {
        if (qubit < 0 || qubit >= circuit.numQubits) {
          errors.push(`Gate ${index}: qubit ${qubit} is out of range [0, ${circuit.numQubits-1}]`);
        }
      });

      // Check if gate matrix exists
      if (!STANDARD_GATES[gate.name] && gate.name !== 'RX' && gate.name !== 'RY' && gate.name !== 'RZ') {
        errors.push(`Gate ${index}: unknown gate "${gate.name}"`);
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get gate matrix for a gate name
   */
  static getGateMatrix(gateName: string, parameters?: number[]): number[][] {
    if (gateName === 'RX' || gateName === 'RY' || gateName === 'RZ') {
      if (!parameters || parameters.length === 0) {
        throw new Error(`${gateName} gate requires parameters`);
      }
      
      // Return rotation gate matrices
      if (gateName === 'RX') {
        const theta = parameters[0];
        return [
          [Math.cos(theta/2), -Math.sin(theta/2)],
          [-Math.sin(theta/2), Math.cos(theta/2)]
        ];
      }
      if (gateName === 'RY') {
        const theta = parameters[0];
        return [
          [Math.cos(theta/2), -Math.sin(theta/2)],
          [Math.sin(theta/2), Math.cos(theta/2)]
        ];
      }
      if (gateName === 'RZ') {
        const phi = parameters[0];
        return [
          [Math.cos(phi/2), -Math.sin(phi/2)],
          [Math.sin(phi/2), Math.cos(phi/2)]
        ];
      }
    }

    const matrix = STANDARD_GATES[gateName];
    if (!matrix) {
      throw new Error(`Unknown gate: ${gateName}`);
    }

    return matrix;
  }

  /**
   * Apply gate to state vector
   */
  static applyGate(state: number[], gate: QuantumGate): number[] {
    const matrix = this.getGateMatrix(gate.name, gate.parameters);
    
    if (gate.qubits.length === 1) {
      // Single qubit gate
      return this.applySingleQubitGate(state, matrix, gate.qubits[0]);
    } else if (gate.qubits.length === 2) {
      // Two qubit gate
      return this.applyTwoQubitGate(state, matrix, gate.qubits[0], gate.qubits[1]);
    }

    throw new Error('Only 1 and 2 qubit gates are supported');
  }

  private static applySingleQubitGate(state: number[], gateMatrix: number[][], qubitIndex: number): number[] {
    const numQubits = Math.log2(state.length);
    const newState = [...state];
    
    // Apply gate to all computational basis states
    for (let i = 0; i < state.length; i++) {
      const basisState = i.toString(2).padStart(numQubits, '0');
      const qubitValue = parseInt(basisState[numQubits - 1 - qubitIndex]);
      
      // Find the basis state with flipped qubit
      const flippedBasis = basisState.substring(0, numQubits - 1 - qubitIndex) + 
                          (qubitValue ^ 1).toString() + 
                          basisState.substring(numQubits - qubitIndex);
      const j = parseInt(flippedBasis, 2);
      
      // Apply gate matrix
      const newAmplitude0 = gateMatrix[0][0] * state[i] + gateMatrix[0][1] * state[j];
      const newAmplitude1 = gateMatrix[1][0] * state[i] + gateMatrix[1][1] * state[j];
      
      newState[i] = newAmplitude0;
      newState[j] = newAmplitude1;
    }
    
    return newState;
  }

  private static applyTwoQubitGate(state: number[], gateMatrix: number[][], qubit1: number, qubit2: number): number[] {
    // Simplified implementation for CNOT-like gates
    const numQubits = Math.log2(state.length);
    const newState = [...state];
    
    for (let i = 0; i < state.length; i++) {
      const basisState = i.toString(2).padStart(numQubits, '0');
      const bit1 = parseInt(basisState[numQubits - 1 - qubit1]);
      const bit2 = parseInt(basisState[numQubits - 1 - qubit2]);
      
      // Apply two-qubit gate logic here
      // This is a simplified implementation
      if (gateMatrix === STANDARD_GATES.CNOT) {
        if (bit1 === 1) {
          // CNOT flips second qubit if first is |1⟩
          const flippedBasis = basisState.substring(0, numQubits - 1 - qubit2) + 
                              (bit2 ^ 1).toString() + 
                              basisState.substring(numQubits - qubit2);
          const j = parseInt(flippedBasis, 2);
          newState[i] = state[j];
          newState[j] = state[i];
        }
      }
    }
    
    return newState;
  }

  /**
   * Calculate Bloch vector from state vector
   */
  static calculateBlochVector(state: number[]): { x: number; y: number; z: number } {
    if (state.length !== 2) {
      throw new Error('Bloch vector calculation only supported for single qubit states');
    }

    const [alpha, beta] = state;
    
    // For real-valued states, simplified Bloch vector calculation
    const x = 2 * alpha * beta;
    const y = 0; // No imaginary component for real states
    const z = alpha * alpha - beta * beta;

    return { x, y, z };
  }
}

export default CircuitOperations;