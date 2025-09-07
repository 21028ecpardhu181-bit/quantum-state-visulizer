import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, Play, Home, Code, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import BlochSphere3D from '@/components/BlochSphere';
import CircuitBuilder from '@/components/CircuitBuilder';
import { 
  simulateCircuit, 
  EXAMPLE_CIRCUITS,
  AVAILABLE_GATES,
  SINGLE_QUBIT_GATES,
  TWO_QUBIT_GATES,
  formatDensityMatrix,
  type QuantumCircuit, 
  type DensityMatrix 
} from '@/utils/quantumSimulation';

const Workspace: React.FC = () => {
  const navigate = useNavigate();
  const [circuitCode, setCircuitCode] = useState('');
  const [reducedStates, setReducedStates] = useState<DensityMatrix[]>([]);
  const [currentCircuit, setCurrentCircuit] = useState<QuantumCircuit | null>(null);
  const [numQubits, setNumQubits] = useState(2);
  const [selectedExample, setSelectedExample] = useState<string>('');
  const [isSimulating, setIsSimulating] = useState(false);

  const handleCircuitChange = (circuit: QuantumCircuit) => {
    setCurrentCircuit(circuit);
    setCircuitCode(JSON.stringify(circuit, null, 2));
  };

  const handleExampleSelect = (exampleName: string) => {
    setSelectedExample(exampleName);
    const example = EXAMPLE_CIRCUITS[exampleName as keyof typeof EXAMPLE_CIRCUITS];
    if (example) {
      setCurrentCircuit(example);
      setCircuitCode(JSON.stringify(example, null, 2));
      setNumQubits(example.numQubits);
    }
  };

  const handleSimulate = async () => {
    if (!currentCircuit) {
      toast.error('Please create or load a circuit first');
      return;
    }

    setIsSimulating(true);
    try {
      const results = simulateCircuit(currentCircuit);
      setReducedStates(results);
      toast.success(`🎯 Simulation complete! Generated ${results.length} reduced density matrices`);
    } catch (error) {
      console.error('Simulation error:', error);
      toast.error('Simulation failed. Please check your circuit.');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleExport = () => {
    if (reducedStates.length === 0) {
      toast.error('No simulation results to export');
      return;
    }

    const data = {
      circuit: currentCircuit,
      results: reducedStates,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum_states_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast('🎯 Quantum states exported successfully!');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <motion.header 
        className="border-b border-primary/20 bg-card/50 backdrop-blur-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/')}
              className="hover:bg-primary/10"
            >
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
            <h1 className="text-2xl font-bold quantum-text-glow">
              Quantum Workspace
            </h1>
          </div>
          
          <Button 
            variant="outline"
            onClick={handleExport}
            disabled={reducedStates.length === 0}
            className="border-accent/30 hover:bg-accent/10"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Results
          </Button>
        </div>
      </motion.header>

      {/* Main workspace */}
      <div className="flex-1 container mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left side - All Controls and Circuit Building */}
        <div className="space-y-6">
          {/* Circuit Controls */}
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full" />
                Circuit Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="visual" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="visual" className="flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    Visual Builder
                  </TabsTrigger>
                  <TabsTrigger value="code" className="flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Code Editor
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="visual" className="space-y-4">
                  <CircuitBuilder
                    onCircuitChange={handleCircuitChange}
                    numQubits={numQubits}
                    onQubitCountChange={setNumQubits}
                  />
                </TabsContent>

                <TabsContent value="code" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Example Circuits
                    </label>
                    <Select onValueChange={handleExampleSelect} value={selectedExample}>
                      <SelectTrigger className="bg-input border-primary/20">
                        <SelectValue placeholder="Load an example circuit..." />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(EXAMPLE_CIRCUITS).map(name => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Available Gates
                    </label>
                    <div className="mb-3 p-3 bg-muted/20 rounded-md text-xs">
                      <div className="mb-2">
                        <span className="font-semibold text-primary">Single-qubit:</span> {SINGLE_QUBIT_GATES.join(', ')}
                      </div>
                      <div>
                        <span className="font-semibold text-accent">Two-qubit:</span> {TWO_QUBIT_GATES.join(', ')}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Circuit JSON
                    </label>
                    <Textarea
                      value={circuitCode}
                      onChange={(e) => setCircuitCode(e.target.value)}
                      placeholder={`{
  "numQubits": 2,
  "gates": [
    {"name": "H", "qubits": [0]},
    {"name": "CNOT", "qubits": [0, 1]}
  ]
}`}
                      className="h-64 font-mono text-sm bg-input border-primary/20 resize-none"
                    />
                  </div>
                </TabsContent>
              </Tabs>

              <Button 
                variant="quantum"
                onClick={handleSimulate}
                disabled={isSimulating || (!circuitCode.trim() && !currentCircuit)}
                className="w-full"
              >
                <Play className="w-4 h-4 mr-2" />
                {isSimulating ? 'Simulating...' : 'Compute Reduced States'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right side - Simulation Results Only */}
        <div className="space-y-6">
          {/* Circuit info */}
          {reducedStates.length > 0 && (
            <div>
              <Card className="border-accent/20">
                <CardHeader>
                  <CardTitle className="text-accent">Simulation Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Total Qubits:</span>
                      <div className="text-lg font-bold">{reducedStates.length}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Avg Purity:</span>
                      <div className="text-lg font-bold">
                        {(reducedStates.reduce((sum, s) => sum + s.purity, 0) / reducedStates.length).toFixed(3)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Bloch spheres grid */}
          {reducedStates.length === 0 ? (
            <Card className="border-muted/20 h-full flex items-center justify-center">
              <CardContent className="text-center p-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-primary/20 animate-quantum-pulse" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Ready for Quantum Simulation</h3>
                <p className="text-muted-foreground">
                  Build your circuit using the controls on the left and click "Compute Reduced States" to see the results
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {reducedStates.map((state, index) => (
                <div key={index}>
                  <Card className="border-primary/20 quantum-sphere-glow">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-center text-primary">
                        Qubit {index}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-center">
                        <BlochSphere3D
                          vector={state.blochVector}
                          purity={state.purity}
                          size={300}
                          showLabels={true}
                          showAngles={true}
                          showDownload={true}
                          qubitIndex={index}
                        />
                      </div>
                      
                      <div className="space-y-3 text-sm">
                        {/* Quantum Properties */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="text-center p-2 bg-muted/20 rounded">
                            <div className="text-muted-foreground text-xs">Purity</div>
                            <div className="font-mono text-lg">{state.purity.toFixed(3)}</div>
                          </div>
                          <div className="text-center p-2 bg-muted/20 rounded">
                            <div className="text-muted-foreground text-xs">Superposition</div>
                            <div className="font-mono text-lg text-cyan-400">
                              {state.superposition?.toFixed(3) || '0.000'}
                            </div>
                          </div>
                        </div>
                        
                        {/* Bloch Vector Components */}
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center">
                            <div className="text-red-400 font-bold">X: {state.blochVector.x.toFixed(2)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-green-400 font-bold">Y: {state.blochVector.y.toFixed(2)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-blue-400 font-bold">Z: {state.blochVector.z.toFixed(2)}</div>
                          </div>
                        </div>
                        
                        {/* Angles */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="text-center">
                            <div className="text-cyan-400">θ: {(Math.acos(Math.abs(state.blochVector.z)) * 180 / Math.PI).toFixed(1)}°</div>
                          </div>
                          <div className="text-center">
                            <div className="text-purple-400">φ: {(Math.atan2(state.blochVector.y, state.blochVector.x) * 180 / Math.PI).toFixed(1)}°</div>
                          </div>
                        </div>
                        
                        {/* Density Matrix */}
                        <div className="mt-3 p-2 bg-muted/10 rounded border">
                          <div className="text-xs text-muted-foreground mb-1">Density Matrix:</div>
                          <pre className="text-xs font-mono text-center leading-tight">
                            {formatDensityMatrix(state.matrix)}
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Workspace;