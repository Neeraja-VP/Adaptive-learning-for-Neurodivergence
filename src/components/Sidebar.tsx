import React from 'react';
import { useStore, UIMode } from '../store/useStore';
import { 
  Type, 
  Zap, 
  Heart, 
  Eye, 
  Settings, 
  MessageSquare, 
  BarChart3,
  Sun,
  Moon,
  Volume2
} from 'lucide-react';
import { motion } from 'motion/react';

export const Sidebar = () => {
  const { uiMode, setUIMode, isBuddyEnabled, toggleBuddy, sensoryLevel, setSensoryLevel, isReadingRulerEnabled, toggleReadingRuler } = useStore();

  const modes: { id: UIMode; label: string; icon: any; color: string }[] = [
    { id: 'default', label: 'Standard', icon: Type, color: 'bg-slate-100' },
    { id: 'dyslexia', label: 'Dyslexia', icon: Eye, color: 'bg-blue-100' },
    { id: 'adhd', label: 'ADHD Focus', icon: Zap, color: 'bg-yellow-100' },
    { id: 'autism', label: 'Calm Mode', icon: Heart, color: 'bg-green-100' },
    { id: 'visual', label: 'Visual', icon: BarChart3, color: 'bg-purple-100' },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen p-6 flex flex-col gap-8 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Zap className="text-white w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">NeuroAdapt</h1>
      </div>

      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Learning Modes</h2>
        <div className="flex flex-col gap-2">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setUIMode(mode.id)}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                uiMode === mode.id 
                  ? `${mode.color} text-slate-900 font-medium shadow-sm ring-1 ring-slate-200` 
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <mode.icon className="w-5 h-5" />
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Sensory Settings</h2>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          {(['low', 'medium', 'high'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setSensoryLevel(level)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                sensoryLevel === level 
                  ? 'bg-white text-slate-900 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {level.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-auto flex flex-col gap-4">
        <button 
          onClick={async () => {
            if (window.aistudio) {
              await window.aistudio.openSelectKey();
            }
          }}
          className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all text-xs font-bold"
        >
          <Settings className="w-4 h-4" />
          Change API Key
        </button>

        <button 
          onClick={toggleReadingRuler}
          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
            isReadingRulerEnabled ? 'border-yellow-200 bg-yellow-50 text-yellow-700' : 'border-slate-200 text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            <span className="font-medium">Reading Ruler</span>
          </div>
          <div className={`w-8 h-4 rounded-full relative transition-colors ${isReadingRulerEnabled ? 'bg-yellow-500' : 'bg-slate-300'}`}>
            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isReadingRulerEnabled ? 'left-4.5' : 'left-0.5'}`} />
          </div>
        </button>

        <button 
          onClick={toggleBuddy}
          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
            isBuddyEnabled ? 'border-indigo-200 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-500'
          }`}
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            <span className="font-medium">AI Buddy</span>
          </div>
          <div className={`w-8 h-4 rounded-full relative transition-colors ${isBuddyEnabled ? 'bg-indigo-500' : 'bg-slate-300'}`}>
            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isBuddyEnabled ? 'left-4.5' : 'left-0.5'}`} />
          </div>
        </button>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Cognitive Load</span>
            <span className="text-xs font-bold text-slate-700">Low</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '25%' }}
              className="h-full bg-emerald-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
