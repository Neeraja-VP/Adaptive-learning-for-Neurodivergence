import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { useWebcam } from '../hooks/useWebcam';
import { 
  Camera, 
  CameraOff, 
  Brain, 
  Activity, 
  AlertCircle,
  Coffee,
  CheckCircle2,
  Layout,
  GraduationCap,
  Users,
  Timer,
  Wand2,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ContentSimplifier } from './ContentSimplifier';
import { AdaptiveQuiz } from './AdaptiveQuiz';
import { TeacherDashboard } from './TeacherDashboard';
import { CognitiveTwin } from './CognitiveTwin';
import { TypographyControls } from './TypographyControls';
import { useCognitiveTwin } from '../hooks/useCognitiveTwin';
import { LESSON_CONTENT } from '../constants';

export const Dashboard = () => {
  const { attentionLevel, cognitiveLoad, uiMode, fontSize, lineSpacing, letterSpacing, name } = useStore();
  const { videoRef, isCameraActive, startCamera, stopCamera, detectionState } = useWebcam();
  const { profile, metrics } = useCognitiveTwin();
  const [activeTab, setActiveTab] = useState<'learning' | 'simplifier' | 'quiz' | 'teacher' | 'twin'>('learning');
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [showFocusNudge, setShowFocusNudge] = useState(false);

  useEffect(() => {
    if (cognitiveLoad > 80 || attentionLevel < 30) {
      setShowBreakModal(true);
    }
  }, [cognitiveLoad, attentionLevel]);

  // Focus Timer Simulation
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    const resetTimer = () => {
      clearTimeout(timeout);
      if (activeTab === 'learning' && !showBreakModal && !showFocusNudge) {
        // Trigger nudge after 15 seconds of inactivity for simulation purposes
        timeout = setTimeout(() => {
          setShowFocusNudge(true);
        }, 15000);
      }
    };

    resetTimer();

    // Reset timer on user interaction within the learning tab
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('click', resetTimer);
    window.addEventListener('scroll', resetTimer);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('click', resetTimer);
      window.removeEventListener('scroll', resetTimer);
    };
  }, [activeTab, showBreakModal, showFocusNudge]);

  const getLoadColor = (load: number) => {
    if (load < 40) return 'text-emerald-500 bg-emerald-50';
    if (load < 70) return 'text-amber-500 bg-amber-50';
    return 'text-rose-500 bg-rose-50';
  };

  const tabs = [
    { id: 'learning', label: 'Learning', icon: GraduationCap },
    { id: 'twin', label: 'Cognitive Twin', icon: Brain },
    { id: 'simplifier', label: 'Simplifier', icon: Layout },
    { id: 'quiz', label: 'Quiz', icon: CheckCircle2 },
    { id: 'teacher', label: 'Insights', icon: Users },
  ];

  const typographyStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: lineSpacing,
    letterSpacing: `${letterSpacing}px`
  };

  return (
    <div className="flex-1 p-8 bg-slate-50 overflow-y-auto">
      <AnimatePresence>
        {showFocusNudge && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 50, x: 50 }}
            className="fixed bottom-8 right-8 z-[150] bg-white rounded-2xl p-6 shadow-2xl border border-indigo-100 max-w-sm"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center shrink-0">
                <Timer className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Still reading?</h3>
                <p className="text-sm text-slate-500 mt-1">You've been on this section for a while. Would you like to simplify the text to make it easier to digest?</p>
              </div>
              <button 
                onClick={() => setShowFocusNudge(false)}
                className="text-slate-400 hover:text-slate-600 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowFocusNudge(false);
                  setActiveTab('simplifier');
                }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700 transition-colors"
              >
                <Wand2 className="w-4 h-4" />
                Simplify Text
              </button>
              <button
                onClick={() => setShowFocusNudge(false)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors"
              >
                I'm good
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBreakModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-10 max-w-md w-full shadow-2xl text-center space-y-6"
            >
              <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                <Coffee className="text-amber-600 w-12 h-12" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-slate-900">Time for a Brain Break!</h2>
                <p className="text-slate-500 mt-2">Buddy noticed you might be feeling a bit overwhelmed. Let's take 2 minutes to recharge.</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={() => setShowBreakModal(false)}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  Take a 2-min Breathing Break
                </button>
                <button 
                  onClick={() => setShowBreakModal(false)}
                  className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                >
                  I'm okay, keep going
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {name}!</h1>
          <p className="text-slate-500">Your personalized learning path is ready.</p>
        </div>
        
        <div className="flex gap-4">
          <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border bg-white shadow-sm`}>
            <Activity className="w-5 h-5 text-indigo-500" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">Attention</p>
              <p className="text-lg font-bold text-slate-900 leading-none mt-1">{attentionLevel}%</p>
            </div>
          </div>

          <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border bg-white shadow-sm`}>
            <Brain className="w-5 h-5 text-purple-500" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none">Cognitive Load</p>
              <p className="text-lg font-bold text-slate-900 leading-none mt-1">{cognitiveLoad}%</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-3 mb-10 bg-white p-2 rounded-[28px] border border-slate-100 w-full md:w-fit shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-3 px-8 py-4 rounded-[22px] text-base font-black transition-all duration-300 ${
              activeTab === tab.id 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200 scale-105' 
                : 'text-slate-500 bg-slate-50/50 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <tab.icon className={`w-6 h-6 ${activeTab === tab.id ? 'text-white' : 'text-indigo-400'}`} />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'learning' && (
          <motion.div 
            key="learning"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-12 gap-6"
          >
            {/* Left Sidebar area */}
            <div className="col-span-4 flex flex-col gap-6">
              {/* Webcam Feed */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-800 flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Attention Monitor
                  </h2>
                  <button 
                    onClick={isCameraActive ? stopCamera : startCamera}
                    className={`p-2 rounded-xl transition-colors ${
                      isCameraActive ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {isCameraActive ? <CameraOff className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
                  </button>
                </div>
                
                <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden relative group">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    className={`w-full h-full object-cover transition-opacity duration-500 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
                  />
                  {!isCameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-2">
                      <Camera className="w-8 h-8 opacity-20" />
                      <p className="text-xs font-medium">Camera Inactive</p>
                    </div>
                  )}
                  {isCameraActive && (
                    <div className="absolute top-4 right-4 flex gap-2">
                      <div className="px-2 py-1 bg-black/50 backdrop-blur-md rounded-lg text-[10px] text-white font-bold flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        TRACKING
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Gaze</p>
                    <p className={`text-sm font-bold ${detectionState.gaze !== 'Centered' ? 'text-rose-600' : 'text-slate-700'}`}>
                      {detectionState.gaze}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Posture</p>
                    <p className={`text-sm font-bold ${detectionState.posture === 'Slumping' ? 'text-amber-600' : 'text-slate-700'}`}>
                      {detectionState.posture}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Fidgeting</p>
                    <p className={`text-sm font-bold ${detectionState.fidgeting === 'High' ? 'text-amber-600' : 'text-slate-700'}`}>
                      {detectionState.fidgeting}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Emotion</p>
                    <p className={`text-sm font-bold ${detectionState.emotion === 'Frustrated' || detectionState.emotion === 'Tired' ? 'text-rose-600' : 'text-slate-700'}`}>
                      {detectionState.emotion}
                    </p>
                  </div>
                </div>
              </div>

              {/* Typography Controls */}
              <TypographyControls />
            </div>

            {/* Main Content Area */}
            <div className="col-span-8 space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Current Lesson: The Solar System</h2>
                  <div className="flex gap-2">
                    <button 
                      onClick={isCameraActive ? stopCamera : startCamera}
                      className={`px-4 py-2 text-white rounded-xl font-medium text-sm transition-colors ${
                        isCameraActive ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      {isCameraActive ? 'Stop Learning' : 'Start Learning'}
                    </button>
                  </div>
                </div>

                <div 
                  className="prose prose-slate max-w-none"
                  style={typographyStyle}
                >
                  <p className="text-slate-600" style={{ fontSize: 'inherit', lineHeight: 'inherit', letterSpacing: 'inherit' }}>
                    The Solar System consists of the Sun and everything that orbits around it. This includes the eight planets, their moons, dwarf planets, and countless small bodies such as asteroids and comets.
                  </p>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                      <h3 className="font-bold text-blue-900 mb-2">Inner Planets</h3>
                      <p className="text-sm text-blue-700" style={{ fontSize: '0.875rem', lineHeight: '1.25rem' }}>Mercury, Venus, Earth, and Mars. These are rocky planets close to the Sun.</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                      <h3 className="font-bold text-purple-900 mb-2">Outer Planets</h3>
                      <p className="text-sm text-purple-700" style={{ fontSize: '0.875rem', lineHeight: '1.25rem' }}>Jupiter, Saturn, Uranus, and Neptune. These are gas giants far from the Sun.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-500" />
                    Learning Progress
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500">Course Completion</span>
                      <span className="text-sm font-bold text-slate-900">65%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 w-[65%]" />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <div className="flex-1 p-3 bg-slate-50 rounded-xl text-center">
                        <p className="text-xl font-bold text-slate-900">12</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Badges</p>
                      </div>
                      <div className="flex-1 p-3 bg-slate-50 rounded-xl text-center">
                        <p className="text-xl font-bold text-slate-900">5d</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">Streak</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Adaptive Insights
                  </h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 items-start">
                      <Coffee className="w-5 h-5 text-amber-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-amber-900">Take a short break?</p>
                        <p className="text-xs text-amber-700">We noticed your attention dipping. A 2-minute stretch could help!</p>
                      </div>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-3 items-start">
                      <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-indigo-900">Visual Mode Suggested</p>
                        <p className="text-xs text-indigo-700">This topic has complex data. Switching to Visual Mode might help.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'simplifier' && (
          <motion.div
            key="simplifier"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <ContentSimplifier />
          </motion.div>
        )}

        {activeTab === 'twin' && (
          <motion.div
            key="twin"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <CognitiveTwin />
          </motion.div>
        )}

        {activeTab === 'quiz' && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <AdaptiveQuiz />
          </motion.div>
        )}

        {activeTab === 'teacher' && (
          <motion.div
            key="teacher"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <TeacherDashboard />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

