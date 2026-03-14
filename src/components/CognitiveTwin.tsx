import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { Brain, Zap, Target, TrendingUp, Clock, MousePointer2, RefreshCw, HelpCircle, Loader2 } from 'lucide-react';
import { useCognitiveTwin } from '../hooks/useCognitiveTwin';

export const CognitiveTwin = () => {
  const { learnerProfile, metrics } = useStore();
  const { evolveProfile } = useCognitiveTwin();
  const [isEvolving, setIsEvolving] = useState(false);
  const [lastEvolvedTime, setLastEvolvedTime] = useState<number>(0);
  const cooldownPeriod = 60000; // 1 minute cooldown

  const handleEvolve = async () => {
    const now = Date.now();
    if (now - lastEvolvedTime < cooldownPeriod) {
      return;
    }

    setIsEvolving(true);
    try {
      await evolveProfile();
      setLastEvolvedTime(Date.now());
    } catch (error) {
      console.error(error);
    } finally {
      setIsEvolving(false);
    }
  };

  const canEvolve = Date.now() - lastEvolvedTime >= cooldownPeriod;
  const secondsRemaining = Math.ceil((cooldownPeriod - (Date.now() - lastEvolvedTime)) / 1000);

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 h-full">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
            <Brain className="text-purple-600 w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Cognitive Twin</h2>
            <p className="text-sm text-slate-500">Your dynamic learner profile</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last Evolved</p>
            <p className="text-xs font-medium text-slate-600">{new Date(learnerProfile.lastUpdated).toLocaleTimeString()}</p>
          </div>
          <button 
            onClick={handleEvolve}
            disabled={isEvolving || !canEvolve}
            className={`p-3 rounded-2xl transition-all relative ${isEvolving || !canEvolve ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-purple-50 text-purple-600 hover:bg-purple-100'}`}
            title={canEvolve ? "Evolve Profile" : `Cooldown: ${secondsRemaining}s`}
          >
            {isEvolving ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
            {!canEvolve && !isEvolving && (
              <span className="absolute -top-1 -right-1 bg-slate-500 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center">
                {secondsRemaining}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="text-xs font-bold text-indigo-900 uppercase">Learning Style</span>
          </div>
          <p className="text-2xl font-bold text-indigo-900">{learnerProfile.preferredStyle}</p>
          <p className="text-xs text-indigo-700 mt-1">Optimizing content for this mode</p>
        </div>
        
        <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-900 uppercase">Reading Speed</span>
          </div>
          <p className="text-2xl font-bold text-emerald-900">{learnerProfile.readingSpeed} <span className="text-sm font-normal">wpm</span></p>
          <p className="text-xs text-emerald-700 mt-1">Adjusting pace to match yours</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Core Strengths
          </h3>
          <div className="flex flex-wrap gap-2">
            {learnerProfile.strengths.map((strength, i) => (
              <span key={i} className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold">
                {strength}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            Support Areas
          </h3>
          <div className="flex flex-wrap gap-2">
            {learnerProfile.needsSupport.map((need, i) => (
              <span key={i} className="px-3 py-1.5 bg-rose-50 text-rose-700 rounded-lg text-xs font-bold border border-rose-100">
                {need}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-6 border-top border-slate-100">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Live Session Metrics</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="flex justify-center mb-1"><Clock className="w-4 h-4 text-slate-400" /></div>
              <p className="text-lg font-bold text-slate-900">{Math.floor(metrics.timeOnPage / 60)}m {metrics.timeOnPage % 60}s</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Time</p>
            </div>
            <div className="text-center">
              <div className="flex justify-center mb-1"><MousePointer2 className="w-4 h-4 text-slate-400" /></div>
              <p className="text-lg font-bold text-slate-900">{metrics.interactionCount}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Interactions</p>
            </div>
            <div className="text-center">
              <div className="flex justify-center mb-1"><TrendingUp className="w-4 h-4 text-slate-400" /></div>
              <p className="text-lg font-bold text-slate-900">{metrics.scrollDepth}%</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Scroll</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
