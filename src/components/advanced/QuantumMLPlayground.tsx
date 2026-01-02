import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Brain,
  Target,
  Lightbulb,
  CheckCircle,
  Loader2,
  Sparkles,
  Zap,
  Star,
  Trophy,
  BookOpen
} from 'lucide-react';
import BlochSphere3D, { BlochVector } from '@/components/core/BlochSphere';

interface LearningScenario {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'classification' | 'prediction';
  estimatedTime: string;
  funFact: string;
}

interface TrainingResult {
  accuracy: number;
  time: number;
  quantumAdvantage: string;
  completedAt: Date;
}

const LEARNING_SCENARIOS: LearningScenario[] = [
  {
    id: 'iris-flowers',
    title: 'Flower Classification',
    description: 'Help a quantum computer learn to identify different types of flowers by their measurements',
    difficulty: 'beginner',
    category: 'classification',
    estimatedTime: '2 minutes',
    funFact: 'Just like how you can identify flowers by their petals and leaves, quantum computers can learn patterns in data!'
  },
  {
    id: 'handwriting',
    title: 'Handwriting Recognition',
    description: 'Teach a quantum AI to read handwritten numbers, just like learning to read your own writing',
    difficulty: 'intermediate',
    category: 'classification',
    estimatedTime: '3 minutes',
    funFact: 'This is the same technology that reads the numbers on checks at the bank!'
  },
  {
    id: 'house-prices',
    title: 'House Price Prediction',
    description: 'Predict how much houses cost based on their features, like guessing the price of your dream home',
    difficulty: 'intermediate',
    category: 'prediction',
    estimatedTime: '3 minutes',
    funFact: 'Real estate agents use similar technology to help people find the right home price!'
  },
  {
    id: 'wine-tasting',
    title: 'Wine Quality Judge',
    description: 'Become a quantum sommelier! Rate wine quality based on chemical measurements',
    difficulty: 'advanced',
    category: 'prediction',
    estimatedTime: '4 minutes',
    funFact: 'Professional wine tasters spend years learning what you can teach a quantum computer in minutes!'
  }
];

export const QuantumMLPlayground: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<LearningScenario | null>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [trainingResult, setTrainingResult] = useState<TrainingResult | null>(null);
  const [currentStep, setCurrentStep] = useState<'choose' | 'learn' | 'train' | 'results'>('choose');

  const [blochVector, setBlochVector] = useState<BlochVector>({ x: 0, y: 0, z: 1 });

  const startLearning = (scenario: LearningScenario) => {
    setSelectedScenario(scenario);
    setCurrentStep('learn');
  };

  const startTraining = async () => {
    if (!selectedScenario) return;

    setIsTraining(true);
    setTrainingProgress(0);
    setCurrentStep('train');

    const startTime = Date.now();

    // Simulate quantum ML training with fun progress updates
    const phases = [
      'Preparing quantum circuits...',
      'Encoding classical data...',
      'Training quantum parameters...',
      'Optimizing quantum states...',
      'Measuring quantum predictions...'
    ];

    for (let phase = 0; phase < phases.length; phase++) {
      for (let progress = 0; progress <= 100; progress += 10) {
        setTrainingProgress(phase * 20 + progress * 0.2);
        const totalProgress = phase * 20 + progress * 0.2;
        const angle = (totalProgress / 100) * 6 * Math.PI;
        setBlochVector({
          x: Math.sin(angle) * (0.3 + totalProgress / 300),
          y: Math.cos(angle) * (0.3 + totalProgress / 300),
          z: Math.sin(angle * 2) * 0.4
        });
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    // Generate results based on difficulty
    const baseAccuracy = selectedScenario.difficulty === 'beginner' ? 0.85 :
                        selectedScenario.difficulty === 'intermediate' ? 0.75 : 0.65;
    const accuracy = baseAccuracy + Math.random() * 0.15;

    const quantumAdvantage = selectedScenario.difficulty === 'beginner' ? '2x faster learning' :
                           selectedScenario.difficulty === 'intermediate' ? '3x better accuracy' :
                           '5x quantum speedup';

    setTrainingResult({
      accuracy,
      time: (Date.now() - startTime) / 1000,
      quantumAdvantage,
      completedAt: new Date()
    });

    setIsTraining(false);
    setCurrentStep('results');
  };

  const resetLearning = () => {
    setSelectedScenario(null);
    setTrainingResult(null);
    setTrainingProgress(0);
    setBlochVector({ x: 0, y: 0, z: 1 });
    setCurrentStep('choose');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center">
          <Brain className="w-5 h-5 text-purple-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Quantum Machine Learning Playground</h2>
          <p className="text-muted-foreground">Learn AI with quantum computers - simple and fun!</p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'choose' ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
          1
        </div>
        <div className={`h-1 w-16 ${currentStep !== 'choose' ? 'bg-purple-500' : 'bg-gray-200'}`} />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'learn' ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
          2
        </div>
        <div className={`h-1 w-16 ${currentStep === 'train' || currentStep === 'results' ? 'bg-purple-500' : 'bg-gray-200'}`} />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'train' ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
          3
        </div>
        <div className={`h-1 w-16 ${currentStep === 'results' ? 'bg-purple-500' : 'bg-gray-200'}`} />
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'results' ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
          4
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentStep === 'choose' && (
          <motion.div
            key="choose"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Choose Your Learning Adventure
                </CardTitle>
                <p className="text-muted-foreground">Pick a fun scenario to learn how quantum computers can help with AI!</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {LEARNING_SCENARIOS.map((scenario) => (
                    <Card
                      key={scenario.id}
                      className={`cursor-pointer transition-all hover:shadow-lg ${
                        selectedScenario?.id === scenario.id ? 'ring-2 ring-purple-500 bg-purple-50' : ''
                      }`}
                      onClick={() => startLearning(scenario)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-lg">{scenario.title}</h3>
                          <Badge variant={
                            scenario.difficulty === 'beginner' ? 'default' :
                            scenario.difficulty === 'intermediate' ? 'secondary' : 'destructive'
                          }>
                            {scenario.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{scenario.description}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>⏱️ {scenario.estimatedTime}</span>
                          <span>🎯 {scenario.category}</span>
                        </div>
                        <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-700">
                          💡 {scenario.funFact}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {currentStep === 'learn' && selectedScenario && (
          <motion.div
            key="learn"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Learning About: {selectedScenario.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">What You'll Learn</h3>
                  <p className="text-gray-700 mb-4">{selectedScenario.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Brain className="w-6 h-6 text-purple-600" />
                      </div>
                      <h4 className="font-medium">Quantum AI</h4>
                      <p className="text-sm text-gray-600">How quantum computers enhance machine learning</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Target className="w-6 h-6 text-blue-600" />
                      </div>
                      <h4 className="font-medium">Pattern Recognition</h4>
                      <p className="text-sm text-gray-600">Finding patterns in complex data</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Sparkles className="w-6 h-6 text-green-600" />
                      </div>
                      <h4 className="font-medium">Future Tech</h4>
                      <p className="text-sm text-gray-600">Real applications of quantum computing</p>
                    </div>
                  </div>
                </div>

                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Fun Fact:</strong> {selectedScenario.funFact}
                  </AlertDescription>
                </Alert>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setCurrentStep('choose')}>
                    ← Back to Choose
                  </Button>
                  <Button onClick={startTraining} className="bg-purple-600 hover:bg-purple-700">
                    Start Training! 🚀
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {currentStep === 'train' && selectedScenario && (
          <motion.div
            key="train"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Training Your Quantum AI
                </CardTitle>
                <p className="text-muted-foreground">Watch as your quantum computer learns {selectedScenario.title.toLowerCase()}!</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="h-80 w-80 mx-auto mb-4">
                    <BlochSphere3D vector={blochVector} showAxes={true} interactive={false} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    {isTraining ? 'Quantum Learning in Progress...' : 'Training Complete!'}
                  </h3>
                  <p className="text-muted-foreground">
                    {isTraining
                      ? 'Your quantum computer is analyzing patterns and learning from the data...'
                      : 'Your AI has learned to recognize patterns just like a human expert!'
                    }
                  </p>
                </div>

                {isTraining && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Learning Progress</span>
                        <span>{Math.round(trainingProgress)}%</span>
                      </div>
                      <Progress value={trainingProgress} className="h-3" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl mb-1">🧠</div>
                        <div className="text-sm font-medium">Quantum Circuits</div>
                        <div className="text-xs text-muted-foreground">Processing data</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl mb-1">⚡</div>
                        <div className="text-sm font-medium">Superposition</div>
                        <div className="text-xs text-muted-foreground">Exploring solutions</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="text-2xl mb-1">🎯</div>
                        <div className="text-sm font-medium">Optimization</div>
                        <div className="text-xs text-muted-foreground">Finding best patterns</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {currentStep === 'results' && selectedScenario && trainingResult && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Training Results: {selectedScenario.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Excellent Work!</h3>
                  <p className="text-muted-foreground">Your quantum AI has successfully learned the task!</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-green-600 mb-1">
                        {Math.round(trainingResult.accuracy * 100)}%
                      </div>
                      <div className="text-sm text-green-700">Accuracy Score</div>
                      <div className="text-xs text-green-600 mt-1">
                        {trainingResult.accuracy > 0.8 ? 'Outstanding!' : trainingResult.accuracy > 0.7 ? 'Great job!' : 'Good work!'}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-1">
                        {trainingResult.time.toFixed(1)}s
                      </div>
                      <div className="text-sm text-blue-700">Training Time</div>
                      <div className="text-xs text-blue-600 mt-1">
                        Quantum speed advantage!
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-purple-200 bg-purple-50">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-1">
                        {trainingResult.quantumAdvantage}
                      </div>
                      <div className="text-sm text-purple-700">Quantum Advantage</div>
                      <div className="text-xs text-purple-600 mt-1">
                        Better than classical computers!
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Success!</strong> Your quantum AI achieved {Math.round(trainingResult.accuracy * 100)}% accuracy in just {trainingResult.time.toFixed(1)} seconds.
                    This demonstrates how quantum computing can enhance machine learning with {trainingResult.quantumAdvantage}!
                  </AlertDescription>
                </Alert>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={resetLearning}>
                    Try Another Scenario
                  </Button>
                  <Button onClick={() => setCurrentStep('choose')} className="bg-purple-600 hover:bg-purple-700">
                    Learn More Topics 🎓
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};