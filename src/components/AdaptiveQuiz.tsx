import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Lightbulb,
  Loader2,
  RefreshCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { geminiService } from '../services/gemini';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  hint: string;
}

export const AdaptiveQuiz = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuizTime, setLastQuizTime] = useState<number>(0);
  const cooldownPeriod = 60000; // 1 minute cooldown
  const [score, setScore] = useState(0);
  const { uiMode, metrics, updateMetrics, learnerProfile } = useStore();

  const fetchQuiz = async () => {
    const now = Date.now();
    if (now - lastQuizTime < cooldownPeriod && questions.length > 0) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await geminiService.generateAdaptiveQuiz("The Solar System", 5, uiMode === 'visual' ? 'visual' : 'text', learnerProfile);
      setQuestions(data);
      setCurrentStep(0);
      setQuizFinished(false);
      setScore(0);
      setLastQuizTime(Date.now());
    } catch (err: any) {
      console.error("Failed to fetch quiz:", err);
      let msg = err.message || "Failed to generate quiz. Please try again.";
      if (msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) {
        msg = "Quota Exceeded: The shared API limit has been reached. You can continue by using your own Google Cloud API key.";
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setError(null);
    }
  };

  const canFetch = Date.now() - lastQuizTime >= cooldownPeriod;
  const secondsRemaining = Math.ceil((cooldownPeriod - (Date.now() - lastQuizTime)) / 1000);

  useEffect(() => {
    // Removed automatic fetch on mount to save API quota
  }, []);

  const handleOptionSelect = (index: number) => {
    setSelectedOption(index);
    const correct = index === questions[currentStep].correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 1);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#22c55e']
      });
    }
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
      setSelectedOption(null);
      setIsCorrect(null);
      setShowHint(false);
    } else {
      setQuizFinished(true);
      // Record final score in metrics for Cognitive Twin
      const finalPercentage = ((score + (isCorrect ? 1 : 0)) / questions.length) * 100;
      updateMetrics({ quizScores: [...metrics.quizScores, finalPercentage] });
    }
  };

  if (error) {
    return (
      <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-6 min-h-[400px] text-center">
        <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center">
          <XCircle className="text-rose-600 w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Quiz Generation Failed</h2>
          <p className="text-slate-500 mt-2 max-w-md mx-auto">{error}</p>
        </div>
        <div className="flex flex-col gap-3 w-full max-w-[240px]">
          <button 
            onClick={fetchQuiz}
            className="w-full px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            Try Again
          </button>
          {error.includes('Quota') && (
            <button 
              onClick={handleSelectKey}
              className="w-full px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              Use My Own API Key
            </button>
          )}
        </div>
      </div>
    );
  }

  if (questions.length === 0 && !isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-6 min-h-[400px] text-center">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
          <HelpCircle className="text-indigo-600 w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Ready for a Quiz?</h2>
          <p className="text-slate-500 mt-2">Test your knowledge about the Solar System!</p>
        </div>
        <button 
          onClick={fetchQuiz}
          disabled={isLoading || (!canFetch && lastQuizTime > 0)}
          className={`px-8 py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center gap-2 ${
            isLoading || (!canFetch && lastQuizTime > 0)
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
          }`}
        >
          <RefreshCcw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Generating...' : !canFetch && lastQuizTime > 0 ? `Cooldown (${secondsRemaining}s)` : 'Generate Personalized Quiz'}
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-4 min-h-[400px]">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
        <p className="text-slate-500 font-medium">Buddy is preparing your personalized quiz...</p>
      </div>
    );
  }

  if (quizFinished) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl p-12 shadow-sm border border-slate-100 text-center space-y-6"
      >
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
          <Trophy className="text-yellow-600 w-10 h-10" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Quiz Completed!</h2>
          <p className="text-slate-500">You've mastered this section. Great job!</p>
        </div>
        <div className="flex justify-center gap-4">
          <div className="px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-2xl font-bold text-slate-900">{score}/{questions.length}</p>
            <p className="text-xs font-bold text-slate-400 uppercase">Score</p>
          </div>
          <div className="px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-2xl font-bold text-slate-900">+{score * 25}</p>
            <p className="text-xs font-bold text-slate-400 uppercase">XP Gained</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <button 
            onClick={() => fetchQuiz()}
            className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-4 h-4" />
            Try Another Quiz
          </button>
        </div>
      </motion.div>
    );
  }

  const question = questions[currentStep];

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <HelpCircle className="text-purple-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Adaptive Quiz</h2>
            <p className="text-sm text-slate-500">Question {currentStep + 1} of {questions.length}</p>
          </div>
        </div>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 w-8 rounded-full transition-all ${
                i === currentStep ? 'bg-indigo-500' : i < currentStep ? 'bg-emerald-500' : 'bg-slate-100'
              }`} 
            />
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <h3 className="text-2xl font-bold text-slate-800">
          {question.question}
        </h3>

        <div className="grid grid-cols-1 gap-4">
          {question.options.map((option, index) => (
            <button
              key={index}
              disabled={selectedOption !== null}
              onClick={() => handleOptionSelect(index)}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center justify-between group ${
                selectedOption === index
                  ? isCorrect 
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900' 
                    : 'bg-rose-50 border-rose-500 text-rose-900'
                  : selectedOption !== null && index === question.correctAnswer
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                    : 'bg-white border-slate-100 hover:border-indigo-200 text-slate-700'
              }`}
            >
              <span className="font-medium">{option}</span>
              {selectedOption === index && (
                isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4">
          <button 
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            {showHint ? "Hide Hint" : "Need a hint?"}
          </button>

          <AnimatePresence>
            {selectedOption !== null && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
              >
                {currentStep === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 items-start">
                <Lightbulb className="w-5 h-5 text-amber-600 mt-0.5" />
                <p className="text-sm text-amber-800 leading-relaxed">
                  <span className="font-bold">Hint:</span> {question.hint}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
