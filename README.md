# Bloch Verse - Quantum Computing Visualization

A modern, interactive quantum computing visualization application featuring 3D Bloch sphere simulations, quantum circuit building, and comprehensive quantum state analysis.

## ✨ Features

### 🎯 Enhanced Bloch Sphere Visualization
- **3D Interactive Bloch Spheres** with full coordinate axes (X, Y, Z)
- **Real-time Quantum State Visualization** with drag-to-rotate and zoom
- **High-Quality PNG Export** functionality for each Bloch sphere
- **Professional Scientific Grid System** with latitude and longitude lines

### 🔬 Advanced Quantum Analysis
- **Density Matrix Display** with formatted mathematical representation
- **Superposition Measurement** showing quantum coherence levels
- **Entanglement Analysis** for multi-qubit systems
- **Bloch Vector Components** (X, Y, Z coordinates) with color coding
- **Angular Information** (θ and φ angles) in degrees
- **Purity Calculations** for quantum state characterization

### 🛠️ Quantum Circuit Builder
- **Visual Drag & Drop Interface** for building quantum circuits
- **Comprehensive Gate Library** including:
  - Single-qubit gates: I, X, Y, Z, H, S, T, RX, RY, RZ
  - Two-qubit gates: CNOT, CZ, SWAP
- **Circuit Configuration** with adjustable qubit count (1-6 qubits)
- **Code Editor** with JSON circuit definition
- **Example Circuits** including Bell states, GHZ states, and more

### 🎨 Modern User Interface
- **Clean, Professional Design** without distracting animations
- **Responsive Layout** optimized for different screen sizes
- **Intuitive Workflow** with logical component organization
- **Real-time Simulation Results** with comprehensive quantum metrics

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/bloch-verse.git
   cd bloch-verse
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:8080` (or the port shown in terminal)

### Usage

1. **Build Quantum Circuits:**
   - Use the Visual Builder tab to drag and drop quantum gates
   - Configure the number of qubits (1-6)
   - Select target qubits for gate placement

2. **Run Simulations:**
   - Click "Compute Reduced States" to simulate your circuit
   - View results in the right panel with detailed quantum analysis

3. **Export Results:**
   - Download individual Bloch spheres as PNG images
   - Export complete simulation data as JSON

## 🧪 Example Circuits

The application includes several pre-built example circuits:

- **Bell State**: Creates maximally entangled two-qubit state
- **GHZ State (3-qubit)**: Three-qubit Greenberger-Horne-Zeilinger state
- **Superposition + Phase**: Demonstrates phase gates and superposition
- **SWAP Test**: Quantum circuit for comparing quantum states
- **Mixed Rotations**: Various rotation gates and their effects
- **All Pauli Gates**: Demonstration of Pauli X, Y, Z gates

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript
- **3D Graphics**: Three.js + React Three Fiber
- **UI Components**: Radix UI + Tailwind CSS
- **Animations**: Framer Motion (minimal, clean animations)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom quantum-themed design

## 📊 Quantum Computing Concepts

This application demonstrates key quantum computing concepts:

- **Bloch Sphere Representation**: Visual representation of single-qubit quantum states
- **Quantum Gates**: Fundamental operations on quantum bits
- **Entanglement**: Quantum correlation between qubits
- **Superposition**: Quantum states existing in multiple states simultaneously
- **Density Matrices**: Mathematical representation of quantum states
- **Partial Trace**: Method for analyzing individual qubits in multi-qubit systems

## 🎯 Use Cases

- **Educational**: Learn quantum computing concepts through visualization
- **Research**: Analyze quantum circuits and their effects
- **Development**: Prototype and test quantum algorithms
- **Presentation**: Create high-quality visualizations for papers and talks

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with modern web technologies for optimal performance
- Inspired by quantum computing education and research needs
- Designed for accessibility and ease of use

---

**Ready to explore the quantum realm?** 🚀 Start building quantum circuits and visualizing quantum states with Bloch Verse!