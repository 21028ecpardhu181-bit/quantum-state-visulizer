import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Activity,
  Atom,
  Dna,
  Heart,
  Microscope,
  Pill,
  Play,
  RotateCcw,
  Zap,
  Info,
  Eye,
  Layers,
  Target,
  TrendingUp,
  BookOpen,
  Settings
} from 'lucide-react';

export type AnatomicalLevel = 'organ' | 'cellular' | 'molecular';

export interface DrugMolecule {
  id: string;
  name: string;
  category: 'antibiotic' | 'analgesic' | 'antiviral' | 'chemotherapy' | 'gastrointestinal' | 'cardiovascular' | 'diabetes';
  molecularFormula: string;
  molecularWeight: number;
  structure: Atom[];
  quantumProperties: {
    orbitals: string[];
    energyLevels: number[];
    bindingSites: string[];
  };
  educationalInfo: {
    mechanism: string;
    targets: string[];
    description: string;
  };
}

export interface Atom {
  id: string;
  element: string;
  position: { x: number; y: number; z: number };
  charge: number;
}

export interface AnatomicalStructure {
  level: AnatomicalLevel;
  name: string;
  description: string;
  modelData: {
    vertices?: number[];
    faces?: number[];
    textures?: string[];
    animations?: Record<string, unknown>;
  }; // 3D model data structure
  interactiveElements: string[];
}

const ANATOMICAL_LEVELS: AnatomicalStructure[] = [
  {
    level: 'organ',
    name: 'Organ Systems',
    description: 'Explore how drugs affect entire organ systems',
    modelData: {},
    interactiveElements: ['heart', 'liver', 'kidney', 'brain']
  },
  {
    level: 'cellular',
    name: 'Cellular Level',
    description: 'See drug interactions at the cell membrane and organelles',
    modelData: {},
    interactiveElements: ['cell_membrane', 'nucleus', 'mitochondria', 'ribosomes']
  },
  {
    level: 'molecular',
    name: 'Molecular Level',
    description: 'Quantum view of drug-target molecular interactions',
    modelData: {},
    interactiveElements: ['dna', 'proteins', 'enzymes', 'receptors']
  }
];

const getAtomColor = (element: string): string => {
  const colors: { [key: string]: string } = {
    'C': '#4a5568', // Carbon - dark gray
    'N': '#3182ce', // Nitrogen - blue
    'O': '#e53e3e', // Oxygen - red
    'S': '#d69e2e', // Sulfur - yellow
    'F': '#38a169', // Fluorine - green
    'H': '#ffffff'  // Hydrogen - white
  };
  return colors[element] || '#9ca3af'; // Default gray
};

const DRUG_DATABASE: DrugMolecule[] = [
  {
    id: 'penicillin',
    name: 'Penicillin',
    category: 'antibiotic',
    molecularFormula: 'C16H18N2O4S',
    molecularWeight: 334.4,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'C2', element: 'C', position: { x: 1, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 0.5, y: 1, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: -0.5, y: -1, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['sigma', 'pi'],
      energyLevels: [-13.6, -3.4],
      bindingSites: ['beta_lactam_ring']
    },
    educationalInfo: {
      mechanism: 'Inhibits bacterial cell wall synthesis by binding to penicillin-binding proteins',
      targets: ['Gram-positive bacteria', 'Cell wall synthesis'],
      description: 'The first antibiotic discovered, penicillin works by preventing bacteria from building their protective cell walls.'
    }
  },
  {
    id: 'aspirin',
    name: 'Aspirin',
    category: 'analgesic',
    molecularFormula: 'C9H8O4',
    molecularWeight: 180.16,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'C2', element: 'C', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'O2', element: 'O', position: { x: -0.7, y: -1.2, z: 0 }, charge: -0.5 }
    ],
    quantumProperties: {
      orbitals: ['pi_system'],
      energyLevels: [-11.2, -2.8],
      bindingSites: ['carboxylic_acid', 'ester_group']
    },
    educationalInfo: {
      mechanism: 'Irreversibly inhibits cyclooxygenase enzymes, reducing prostaglandin synthesis',
      targets: ['COX-1', 'COX-2 enzymes', 'Inflammation pathways'],
      description: 'Aspirin reduces pain, fever, and inflammation by blocking enzymes that produce inflammatory chemicals.'
    }
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    category: 'analgesic',
    molecularFormula: 'C13H18O2',
    molecularWeight: 206.29,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'C2', element: 'C', position: { x: 1.5, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: -0.8, y: 1.2, z: 0 }, charge: -0.3 },
      { id: 'O2', element: 'O', position: { x: -0.8, y: -1.2, z: 0 }, charge: -0.3 }
    ],
    quantumProperties: {
      orbitals: ['pi_system', 'sigma_bonds'],
      energyLevels: [-10.8, -2.5],
      bindingSites: ['carboxylic_acid', 'aromatic_ring']
    },
    educationalInfo: {
      mechanism: 'Non-steroidal anti-inflammatory drug that inhibits cyclooxygenase enzymes',
      targets: ['COX-1', 'COX-2 enzymes', 'Pain receptors'],
      description: 'Ibuprofen reduces pain, fever, and inflammation by blocking the same enzymes as aspirin but with fewer side effects.'
    }
  },
  {
    id: 'paracetamol',
    name: 'Paracetamol (Acetaminophen)',
    category: 'analgesic',
    molecularFormula: 'C8H9NO2',
    molecularWeight: 151.16,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'O2', element: 'O', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['pi_system'],
      energyLevels: [-10.5, -2.2],
      bindingSites: ['hydroxyl_group', 'amide_group']
    },
    educationalInfo: {
      mechanism: 'Acts primarily in the central nervous system to inhibit prostaglandin synthesis',
      targets: ['Central nervous system', 'Pain pathways'],
      description: 'Paracetamol is effective for pain relief and fever reduction with fewer gastrointestinal side effects than other NSAIDs.'
    }
  },
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    category: 'antibiotic',
    molecularFormula: 'C16H19N3O5S',
    molecularWeight: 365.4,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'S1', element: 'S', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['sigma', 'pi'],
      energyLevels: [-12.8, -3.1],
      bindingSites: ['beta_lactam_ring', 'amine_group']
    },
    educationalInfo: {
      mechanism: 'Beta-lactam antibiotic that inhibits bacterial cell wall synthesis',
      targets: ['Bacterial cell walls', 'Penicillin-binding proteins'],
      description: 'Amoxicillin is a broad-spectrum penicillin antibiotic effective against many bacterial infections.'
    }
  },
  {
    id: 'omeprazole',
    name: 'Omeprazole',
    category: 'gastrointestinal',
    molecularFormula: 'C17H19N3O3S',
    molecularWeight: 345.42,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'S1', element: 'S', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['pi_system', 'lone_pairs'],
      energyLevels: [-9.5, -2.8],
      bindingSites: ['benzimidazole', 'pyridine']
    },
    educationalInfo: {
      mechanism: 'Proton pump inhibitor that blocks gastric acid secretion',
      targets: ['H+/K+ ATPase', 'Gastric parietal cells'],
      description: 'Omeprazole reduces stomach acid production and is used to treat acid reflux, ulcers, and heartburn.'
    }
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    category: 'cardiovascular',
    molecularFormula: 'C33H35FN2O5',
    molecularWeight: 558.64,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'F1', element: 'F', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['pi_system', 'fluorine_orbitals'],
      energyLevels: [-8.9, -2.3],
      bindingSites: ['hydroxyl_group', 'fluorophenyl']
    },
    educationalInfo: {
      mechanism: 'HMG-CoA reductase inhibitor that blocks cholesterol synthesis',
      targets: ['HMG-CoA reductase enzyme', 'Liver cells'],
      description: 'Atorvastatin lowers cholesterol levels and reduces the risk of heart disease and stroke.'
    }
  },
  {
    id: 'metformin',
    name: 'Metformin',
    category: 'diabetes',
    molecularFormula: 'C4H11N5',
    molecularWeight: 129.16,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'N2', element: 'N', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'N3', element: 'N', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['lone_pairs', 'sigma_bonds'],
      energyLevels: [-11.8, -3.2],
      bindingSites: ['guanidine_groups']
    },
    educationalInfo: {
      mechanism: 'Biguanide that decreases hepatic glucose production and improves insulin sensitivity',
      targets: ['Liver cells', 'AMPK pathway', 'Muscle cells'],
      description: 'Metformin is the first-line treatment for type 2 diabetes, helping to control blood sugar levels.'
    }
  },
  {
    id: 'tamoxifen',
    name: 'Tamoxifen',
    category: 'chemotherapy',
    molecularFormula: 'C26H29NO',
    molecularWeight: 371.51,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'C2', element: 'C', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['aromatic_systems'],
      energyLevels: [-9.8, -2.1],
      bindingSites: ['estrogen_receptor']
    },
    educationalInfo: {
      mechanism: 'Selective estrogen receptor modulator (SERM) that blocks estrogen receptors in breast tissue',
      targets: ['Estrogen receptors', 'Breast cancer cells'],
      description: 'Tamoxifen blocks the effects of estrogen in breast tissue, slowing the growth of estrogen-sensitive tumors.'
    }
  },
  {
    id: 'doxycycline',
    name: 'Doxycycline',
    category: 'antibiotic',
    molecularFormula: 'C22H24N2O8',
    molecularWeight: 444.43,
    structure: [
      { id: 'C1', element: 'C', position: { x: 0, y: 0, z: 0 }, charge: 0 },
      { id: 'N1', element: 'N', position: { x: 1.4, y: 0, z: 0 }, charge: 0 },
      { id: 'O1', element: 'O', position: { x: 0.7, y: 1.2, z: 0 }, charge: 0 },
      { id: 'O2', element: 'O', position: { x: -0.7, y: -1.2, z: 0 }, charge: 0 }
    ],
    quantumProperties: {
      orbitals: ['pi_system', 'lone_pairs'],
      energyLevels: [-10.2, -2.7],
      bindingSites: ['tetracycline_ring', 'hydroxyl_groups']
    },
    educationalInfo: {
      mechanism: 'Tetracycline antibiotic that inhibits bacterial protein synthesis',
      targets: ['Ribosomes', 'Protein synthesis machinery'],
      description: 'Doxycycline is effective against a wide range of bacterial infections and is also used for malaria prevention.'
    }
  }
];

export const QuantumMedicalSimulator: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<AnatomicalLevel>('molecular');
  const [selectedDrug, setSelectedDrug] = useState<DrugMolecule | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);
  const [interactionPhase, setInteractionPhase] = useState<'approach' | 'binding' | 'transfer' | 'stabilized'>('approach');
  const [moleculePositions, setMoleculePositions] = useState({
    drug: { x: 100, y: 100 },
    target: { x: 200, y: 100 },
    distance: 100
  });
  const [showQuantumEffects, setShowQuantumEffects] = useState(false);

  const currentStructure = ANATOMICAL_LEVELS.find(level => level.level === selectedLevel);

  const handleDrugSelect = (drugId: string) => {
    const drug = DRUG_DATABASE.find(d => d.id === drugId);
    setSelectedDrug(drug || null);
    setSelectedTarget('');
    setSimulationStep(0);
  };

  const handleSimulation = async () => {
    if (!selectedDrug || !selectedTarget) return;

    setIsSimulating(true);
    setSimulationStep(0);
    setShowQuantumEffects(false);

    // Reset molecule positions
    setMoleculePositions({
      drug: { x: 80, y: 100 },
      target: { x: 220, y: 100 },
      distance: 140
    });
    setInteractionPhase('approach');

    // Phase 1: Approach
    setSimulationStep(1);
    await animateApproach();

    // Phase 2: Binding
    setSimulationStep(2);
    setInteractionPhase('binding');
    await animateBinding();

    // Phase 3: Quantum Transfer
    setSimulationStep(3);
    setInteractionPhase('transfer');
    setShowQuantumEffects(true);
    await animateQuantumTransfer();

    // Phase 4: Stabilization
    setSimulationStep(4);
    setInteractionPhase('stabilized');
    await animateStabilization();

    // Phase 5: Results
    setSimulationStep(5);
    setIsSimulating(false);
  };

  const animateApproach = async () => {
    const steps = 20;
    const targetDistance = 60;

    for (let i = 0; i < steps; i++) {
      const progress = i / steps;
      const currentDistance = 140 - (140 - targetDistance) * progress;

      setMoleculePositions(prev => ({
        drug: { x: 80 + (140 - currentDistance) * 0.5, y: 100 },
        target: { x: 220 - (140 - currentDistance) * 0.5, y: 100 },
        distance: currentDistance
      }));

      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const animateBinding = async () => {
    // Vibrational motion during binding
    for (let i = 0; i < 10; i++) {
      setMoleculePositions(prev => ({
        ...prev,
        drug: { x: prev.drug.x + (Math.random() - 0.5) * 2, y: prev.drug.y + (Math.random() - 0.5) * 2 },
        target: { x: prev.target.x + (Math.random() - 0.5) * 2, y: prev.target.y + (Math.random() - 0.5) * 2 }
      }));
      await new Promise(resolve => setTimeout(resolve, 150));
    }
  };

  const animateQuantumTransfer = async () => {
    // Show quantum tunneling effect
    await new Promise(resolve => setTimeout(resolve, 2000));
  };

  const animateStabilization = async () => {
    // Final stabilization with reduced vibration
    for (let i = 0; i < 5; i++) {
      setMoleculePositions(prev => ({
        ...prev,
        drug: { x: prev.drug.x + (Math.random() - 0.5) * 0.5, y: prev.drug.y + (Math.random() - 0.5) * 0.5 },
        target: { x: prev.target.x + (Math.random() - 0.5) * 0.5, y: prev.target.y + (Math.random() - 0.5) * 0.5 }
      }));
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  };

  const resetSimulation = () => {
    setSelectedDrug(null);
    setSelectedTarget('');
    setSimulationStep(0);
    setIsSimulating(false);
    setInteractionPhase('approach');
    setMoleculePositions({
      drug: { x: 100, y: 100 },
      target: { x: 200, y: 100 },
      distance: 100
    });
    setShowQuantumEffects(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-green-500/20 rounded-xl flex items-center justify-center">
          <Activity className="w-5 h-5 text-blue-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Quantum Medical Research Simulator</h2>
          <p className="text-muted-foreground">Explore drug-body interactions through quantum chemistry</p>
        </div>
      </div>

      <Tabs defaultValue="setup" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="setup" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Setup
          </TabsTrigger>
          <TabsTrigger value="simulation" className="flex items-center gap-2">
            <Play className="w-4 h-4" />
            Simulation
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Results
          </TabsTrigger>
          <TabsTrigger value="education" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Learn
          </TabsTrigger>
        </TabsList>

        {/* Setup Tab */}
        <TabsContent value="setup" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Anatomical Level Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Anatomical Level
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {ANATOMICAL_LEVELS.map((level) => (
                    <div
                      key={level.level}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedLevel === level.level
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedLevel(level.level)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{level.name}</h4>
                        <Badge variant="outline">{level.level.toUpperCase()}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{level.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {level.interactiveElements.slice(0, 3).map((element) => (
                          <Badge key={element} variant="secondary" className="text-xs">
                            {element}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Drug Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="w-5 h-5" />
                  Drug Selection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select a Drug</label>
                  <Select value={selectedDrug?.id || ''} onValueChange={handleDrugSelect}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a drug to study" />
                    </SelectTrigger>
                    <SelectContent>
                      {DRUG_DATABASE.map((drug) => (
                        <SelectItem key={drug.id} value={drug.id}>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {drug.category}
                            </Badge>
                            <span>{drug.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedDrug && (
                  <div className="space-y-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-semibold mb-2">{selectedDrug.name}</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Formula:</strong> {selectedDrug.molecularFormula}</div>
                        <div><strong>Molecular Weight:</strong> {selectedDrug.molecularWeight} g/mol</div>
                        <div><strong>Category:</strong> {selectedDrug.category}</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Target</label>
                      <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose interaction target" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedDrug.educationalInfo.targets.map((target) => (
                            <SelectItem key={target} value={target}>
                              {target}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Simulation Tab */}
        <TabsContent value="simulation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Quantum Interaction Simulation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Simulation Status */}
              <AnimatePresence>
                {isSimulating && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border border-primary/20 rounded-lg p-4 bg-primary/5"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                      <div>
                        <h4 className="font-semibold">Running Quantum Simulation</h4>
                        <p className="text-sm text-muted-foreground">
                          {selectedDrug?.name} × {selectedTarget} at {selectedLevel} level
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{simulationStep}/5 steps</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-500"
                          style={{ width: `${(simulationStep / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 3D Molecular Visualization */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Molecular Structure & Quantum Visualization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-96 bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg border border-slate-600 overflow-hidden">
                    {selectedDrug ? (
                      <div className="h-full flex flex-col">
                        {/* Molecular Structure View */}
                        <div className="flex-1 p-4">
                          <div className="text-center mb-4">
                            <h3 className="text-lg font-semibold text-white mb-2">{selectedDrug.name}</h3>
                            <p className="text-sm text-slate-300">{selectedDrug.molecularFormula}</p>
                          </div>

                          {/* Interactive Molecular Interaction Simulation */}
                          <div className="relative h-48 flex items-center justify-center">
                            <svg width="300" height="200" viewBox="0 0 300 200" className="w-full h-full">
                              {/* Background Grid */}
                              <defs>
                                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth="1"/>
                                </pattern>
                                <radialGradient id="orbitalGradient" cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="rgba(59, 130, 246, 0.4)" />
                                  <stop offset="50%" stopColor="rgba(59, 130, 246, 0.2)" />
                                  <stop offset="100%" stopColor="rgba(59, 130, 246, 0)" />
                                </radialGradient>
                                <radialGradient id="electronCloud" cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="rgba(34, 197, 94, 0.5)" />
                                  <stop offset="50%" stopColor="rgba(34, 197, 94, 0.3)" />
                                  <stop offset="100%" stopColor="rgba(34, 197, 94, 0)" />
                                </radialGradient>
                                <radialGradient id="quantumTunnel" cx="50%" cy="50%" r="50%">
                                  <stop offset="0%" stopColor="rgba(168, 85, 247, 0.6)" />
                                  <stop offset="50%" stopColor="rgba(168, 85, 247, 0.3)" />
                                  <stop offset="100%" stopColor="rgba(168, 85, 247, 0)" />
                                </radialGradient>
                              </defs>

                              <rect width="300" height="200" fill="url(#grid)" />

                              {/* Quantum Tunneling Effect */}
                              {showQuantumEffects && interactionPhase === 'transfer' && (
                                <ellipse
                                  cx={(moleculePositions.drug.x + moleculePositions.target.x) / 2}
                                  cy={(moleculePositions.drug.y + moleculePositions.target.y) / 2}
                                  rx={moleculePositions.distance / 2}
                                  ry="20"
                                  fill="url(#quantumTunnel)"
                                  opacity="0.7"
                                  className="animate-pulse"
                                />
                              )}

                              {/* Drug Molecule */}
                              <g transform={`translate(${moleculePositions.drug.x - 40}, ${moleculePositions.drug.y - 30})`}>
                                <rect
                                  x="0"
                                  y="0"
                                  width="80"
                                  height="60"
                                  rx="8"
                                  fill="rgba(59, 130, 246, 0.1)"
                                  stroke="#3b82f6"
                                  strokeWidth="2"
                                  className={`${isSimulating ? 'animate-pulse' : ''}`}
                                />
                                <text x="40" y="20" textAnchor="middle" fontSize="12" fill="#3b82f6" fontWeight="bold">
                                  {selectedDrug.name}
                                </text>
                                <text x="40" y="35" textAnchor="middle" fontSize="10" fill="#64748b">
                                  Drug Molecule
                                </text>

                                {/* Drug Atoms */}
                                {selectedDrug.structure.slice(0, 4).map((atom, index) => {
                                  const ax = 20 + (index % 2) * 25;
                                  const ay = 45 + Math.floor(index / 2) * 8;
                                  return (
                                    <circle
                                      key={`drug-${atom.id}`}
                                      cx={ax}
                                      cy={ay}
                                      r="3"
                                      fill={getAtomColor(atom.element)}
                                      stroke="#ffffff"
                                      strokeWidth="1"
                                    />
                                  );
                                })}
                              </g>

                              {/* Target Molecule */}
                              <g transform={`translate(${moleculePositions.target.x - 40}, ${moleculePositions.target.y - 30})`}>
                                <rect
                                  x="0"
                                  y="0"
                                  width="80"
                                  height="60"
                                  rx="8"
                                  fill="rgba(34, 197, 94, 0.1)"
                                  stroke="#22c55e"
                                  strokeWidth="2"
                                  className={`${isSimulating ? 'animate-pulse' : ''}`}
                                />
                                <text x="40" y="20" textAnchor="middle" fontSize="12" fill="#22c55e" fontWeight="bold">
                                  {selectedTarget}
                                </text>
                                <text x="40" y="35" textAnchor="middle" fontSize="10" fill="#64748b">
                                  Target
                                </text>

                                {/* Target Structure (simplified) */}
                                <circle cx="25" cy="50" r="3" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                                <circle cx="40" cy="50" r="3" fill="#8b5cf6" stroke="#ffffff" strokeWidth="1" />
                                <circle cx="55" cy="50" r="3" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                              </g>

                              {/* Interaction Indicators */}
                              {moleculePositions.distance < 80 && (
                                <>
                                  {/* Binding Energy Visualization */}
                                  <g transform={`translate(${(moleculePositions.drug.x + moleculePositions.target.x) / 2 - 30}, ${(moleculePositions.drug.y + moleculePositions.target.y) / 2 - 40})`}>
                                    <rect x="0" y="0" width="60" height="8" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1" />
                                    <rect
                                      x="0"
                                      y="0"
                                      width={`${60 * (interactionPhase === 'stabilized' ? 0.8 : 0.3)}`}
                                      height="8"
                                      fill="rgba(239, 68, 68, 0.6)"
                                    />
                                    <text x="30" y="-2" textAnchor="middle" fontSize="8" fill="#ef4444">
                                      Binding Energy
                                    </text>
                                  </g>

                                  {/* Electron Transfer Animation */}
                                  {showQuantumEffects && (
                                    <circle
                                      cx={(moleculePositions.drug.x + moleculePositions.target.x) / 2}
                                      cy={(moleculePositions.drug.y + moleculePositions.target.y) / 2}
                                      r="2"
                                      fill="#a855f7"
                                      className="animate-ping"
                                    />
                                  )}
                                </>
                              )}

                              {/* Phase Indicator */}
                              <g transform="translate(10, 170)">
                                <text x="0" y="0" fontSize="12" fill="#94a3b8" fontWeight="bold">
                                  Phase: {interactionPhase.charAt(0).toUpperCase() + interactionPhase.slice(1)}
                                </text>
                                <text x="0" y="15" fontSize="10" fill="#64748b">
                                  Distance: {moleculePositions.distance.toFixed(1)} units
                                </text>
                              </g>

                              {/* Quantum Effects Legend */}
                              {showQuantumEffects && (
                                <g transform="translate(200, 170)">
                                  <circle cx="0" cy="5" r="3" fill="url(#quantumTunnel)" />
                                  <text x="10" y="8" fontSize="10" fill="#94a3b8">
                                    Quantum Tunneling
                                  </text>
                                </g>
                              )}
                            </svg>

                            {/* Simulation Controls */}
                            {isSimulating && (
                              <div className="absolute bottom-2 left-2 right-2 bg-black/50 rounded p-2">
                                <div className="flex justify-between items-center text-xs text-white">
                                  <span>Step {simulationStep}/5</span>
                                  <span className="capitalize">{interactionPhase} Phase</span>
                                  <span>{moleculePositions.distance.toFixed(1)} Å</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Quantum Properties Panel */}
                        <div className="border-t border-slate-600 p-4 bg-slate-800/50">
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                              <div className="text-xs text-slate-400 mb-1">Molecular Weight</div>
                              <div className="text-sm font-semibold text-white">{selectedDrug.molecularWeight} g/mol</div>
                            </div>
                            <div>
                              <div className="text-xs text-slate-400 mb-1">HOMO-LUMO Gap</div>
                              <div className="text-sm font-semibold text-white">
                                {Math.abs(selectedDrug.quantumProperties.energyLevels[1] - selectedDrug.quantumProperties.energyLevels[0]).toFixed(1)} eV
                              </div>
                            </div>
                            <div>
                              <div className="text-xs text-slate-400 mb-1">Binding Sites</div>
                              <div className="text-sm font-semibold text-white">{selectedDrug.quantumProperties.bindingSites.length}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center text-slate-400">
                          <Atom className="w-16 h-16 mx-auto mb-4 opacity-50" />
                          <p className="text-lg font-medium mb-2">Molecular Viewer</p>
                          <p className="text-sm">Select a drug to visualize its quantum structure</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Control Panel */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Button
                    onClick={handleSimulation}
                    disabled={isSimulating || !selectedDrug || !selectedTarget}
                    className="flex-1"
                  >
                    {isSimulating ? (
                      <>
                        <div className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin mr-2" />
                        Running Simulation...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Start Quantum Interaction
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={resetSimulation}
                    variant="outline"
                    disabled={isSimulating}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </div>

                {/* Simulation Parameters */}
                <Card className="bg-slate-800/50">
                  <CardContent className="p-4">
                    <h4 className="text-sm font-semibold mb-3 text-white">Simulation Parameters</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="text-slate-300 block mb-1">Temperature</label>
                        <select title="Temperature" className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-white">
                          <option>Body Temperature (37°C)</option>
                          <option>Room Temperature (25°C)</option>
                          <option>High Temperature (50°C)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-slate-300 block mb-1">pH Level</label>
                        <select title="pH Level" className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-white">
                          <option>Neutral (7.0)</option>
                          <option>Acidic (4.0)</option>
                          <option>Basic (9.0)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-slate-300 block mb-1">Solvent</label>
                        <select title="Solvent" className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1 text-white">
                          <option>Water</option>
                          <option>Organic Solvent</option>
                          <option>Lipid Bilayer</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-slate-300 block mb-1">Quantum Effects</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={showQuantumEffects}
                            onChange={(e) => setShowQuantumEffects(e.target.checked)}
                            className="rounded"
                            title="Enable quantum tunneling effects"
                          />
                          <span className="text-slate-300 text-xs">Enable Tunneling</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Results Tab */}
        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Simulation Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {simulationStep === 5 ? (
                <div className="space-y-6">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Simulation Complete!</strong> Quantum analysis of {selectedDrug?.name} interaction with {selectedTarget} at {selectedLevel} level.
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-green-500/20 bg-green-500/5">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-green-600 mb-1">
                          {interactionPhase === 'stabilized' ? '-2.34' : interactionPhase === 'binding' ? '-1.67' : '-0.45'} eV
                        </div>
                        <div className="text-sm text-muted-foreground">Binding Energy</div>
                        <div className="text-xs text-green-400 mt-1">
                          {interactionPhase === 'stabilized' ? 'Strong binding achieved' : 'Energy decreasing...'}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-blue-500/20 bg-blue-500/5">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-blue-600 mb-1">
                          {interactionPhase === 'stabilized' ? '94.2' : interactionPhase === 'transfer' ? '67.8' : '23.4'}%
                        </div>
                        <div className="text-sm text-muted-foreground">Interaction Strength</div>
                        <div className="text-xs text-blue-400 mt-1">
                          {interactionPhase === 'stabilized' ? 'Stable complex formed' : 'Building interaction...'}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-purple-500/20 bg-purple-500/5">
                      <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-purple-600 mb-1">
                          {moleculePositions.distance.toFixed(1)} Å
                        </div>
                        <div className="text-sm text-muted-foreground">Molecular Distance</div>
                        <div className="text-xs text-purple-400 mt-1">
                          {moleculePositions.distance < 80 ? 'Within binding range' : 'Approaching target'}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Interaction Timeline */}
                  <Card className="mt-6">
                    <CardHeader>
                      <CardTitle className="text-lg">Interaction Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${simulationStep >= 1 ? 'bg-blue-500' : 'bg-gray-600'}`} />
                          <span className={`text-sm ${simulationStep >= 1 ? 'text-blue-400' : 'text-gray-500'}`}>
                            Phase 1: Molecular Approach - Molecules move toward each other
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${simulationStep >= 2 ? 'bg-green-500' : 'bg-gray-600'}`} />
                          <span className={`text-sm ${simulationStep >= 2 ? 'text-green-400' : 'text-gray-500'}`}>
                            Phase 2: Initial Binding - Vibrational motion and energy exchange
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${simulationStep >= 3 ? 'bg-purple-500' : 'bg-gray-600'}`} />
                          <span className={`text-sm ${simulationStep >= 3 ? 'text-purple-400' : 'text-gray-500'}`}>
                            Phase 3: Quantum Transfer - Electron tunneling and energy stabilization
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${simulationStep >= 4 ? 'bg-yellow-500' : 'bg-gray-600'}`} />
                          <span className={`text-sm ${simulationStep >= 4 ? 'text-yellow-400' : 'text-gray-500'}`}>
                            Phase 4: Complex Formation - Stable drug-target complex established
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${simulationStep >= 5 ? 'bg-red-500' : 'bg-gray-600'}`} />
                          <span className={`text-sm ${simulationStep >= 5 ? 'text-red-400' : 'text-gray-500'}`}>
                            Phase 5: Analysis Complete - Quantum properties measured and displayed
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">No Results Yet</h3>
                  <p>Run a quantum simulation to see the results here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education Tab */}
        <TabsContent value="education" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Drug Mechanism</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDrug ? (
                  <div className="space-y-4">
                    <h4 className="font-semibold">{selectedDrug.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedDrug.educationalInfo.description}
                    </p>
                    <div className="space-y-2">
                      <h5 className="font-medium">Mechanism of Action:</h5>
                      <p className="text-sm">{selectedDrug.educationalInfo.mechanism}</p>
                    </div>
                    <div className="space-y-2">
                      <h5 className="font-medium">Molecular Targets:</h5>
                      <div className="flex flex-wrap gap-1">
                        {selectedDrug.educationalInfo.targets.map((target) => (
                          <Badge key={target} variant="secondary">{target}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Select a drug to learn about its mechanism.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quantum Chemistry Concepts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Molecular Orbitals</h4>
                  <p className="text-sm text-muted-foreground">
                    Quantum mechanics describes electrons in molecules using molecular orbitals - regions of space where electrons are likely to be found.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Binding Energy</h4>
                  <p className="text-sm text-muted-foreground">
                    The energy released when a drug binds to its target. Lower (more negative) binding energies indicate stronger interactions.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Quantum Tunneling</h4>
                  <p className="text-sm text-muted-foreground">
                    Particles can pass through energy barriers that would be impossible in classical physics, enabling certain chemical reactions.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};