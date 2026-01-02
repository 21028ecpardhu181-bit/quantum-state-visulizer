# Quantum Backend API

This is the backend API for IBM Quantum integration with the Bloch-Verse Quantum State Visualizer.

## Setup

### 1. Install Node.js Dependencies

```bash
cd backend
npm install
```

### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=3001
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### 4. Start the Backend

```bash
# Development mode with auto-restart
npm run dev

# Or production mode
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Check if the API is running

### Authentication
- `POST /api/quantum/auth` - Authenticate with IBM Quantum
  - Body: `{ "token": "your_ibm_token", "backend": "backend_name" }`

### Circuit Execution
- `POST /api/quantum/execute` - Execute quantum circuit
  - Body: `{ "token": "your_ibm_token", "backend": "backend_name", "circuit": {...}, "initialState": "ket0", "customState": {...}, "shots": 1024 }`

### Backend Information
- `GET /api/quantum/backends?token=your_token` - Get available backends

## Python Integration

The backend uses Python with Qiskit to execute quantum circuits. The `quantum_executor.py` script:

1. Receives circuit data via stdin
2. Creates quantum circuits using Qiskit
3. Executes on IBM Quantum or local simulator
4. Returns results as JSON via stdout

## Supported Backends

- **Simulators:**
  - IBM QASM Simulator (32 qubits)
  - Statevector Simulator (24 qubits)
  - Matrix Product State Simulator (100 qubits)

- **Hardware:**
  - IBM Lima (5 qubits)
  - IBM Belem (5 qubits)
  - IBM Quito (5 qubits)

## Error Handling

The API includes comprehensive error handling for:
- Invalid IBM Quantum tokens
- Backend unavailability
- Circuit execution errors
- Python process failures

## Security

- Rate limiting (100 requests per 15 minutes per IP)
- CORS protection
- Input validation
- Secure token handling
