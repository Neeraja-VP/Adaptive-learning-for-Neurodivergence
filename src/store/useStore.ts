import { create } from 'zustand';

export type UIMode = 'default' | 'dyslexia' | 'adhd' | 'autism' | 'visual';
export type SensoryLevel = 'low' | 'medium' | 'high';

interface UserState {
  id: string;
  name: string;
  uiMode: UIMode;
  sensoryLevel: SensoryLevel;
  fontSize: number;
  lineSpacing: number;
  letterSpacing: number;
  fontFamily: string;
  isBuddyEnabled: boolean;
  isAutoSupportEnabled: boolean;
  isReadingRulerEnabled: boolean;
  cognitiveLoad: number; // 0-100
  attentionLevel: number; // 0-100
  simplifiedContent: string;
  learnerProfile: {
    preferredStyle: string;
    readingSpeed: number; // words per minute
    averageEngagement: number;
    strengths: string[];
    needsSupport: string[];
    lastUpdated: string;
  };
  metrics: {
    scrollDepth: number;
    timeOnPage: number;
    interactionCount: number;
    quizScores: number[];
  };
  detectionState: {
    gaze: string;
    posture: string;
    fidgeting: string;
    emotion: string;
  };
  
  setUIMode: (mode: UIMode) => void;
  setSensoryLevel: (level: SensoryLevel) => void;
  setFontSize: (size: number) => void;
  setLineSpacing: (spacing: number) => void;
  setLetterSpacing: (spacing: number) => void;
  setFontFamily: (font: string) => void;
  setCognitiveLoad: (load: number) => void;
  setAttentionLevel: (level: number) => void;
  setSimplifiedContent: (content: string) => void;
  setLearnerProfile: (profile: any) => void;
  updateMetrics: (metrics: Partial<UserState['metrics']>) => void;
  setDetectionState: (state: any) => void;
  toggleBuddy: () => void;
  toggleAutoSupport: () => void;
  toggleReadingRuler: () => void;
}

export const useStore = create<UserState>((set) => ({
  id: 'student-1',
  name: 'User',
  uiMode: 'default',
  sensoryLevel: 'medium',
  fontSize: 18,
  lineSpacing: 1.5,
  letterSpacing: 0,
  fontFamily: 'Inter',
  isBuddyEnabled: true,
  isAutoSupportEnabled: false, // Default to false to save quota
  isReadingRulerEnabled: false,
  cognitiveLoad: 20,
  attentionLevel: 85,
  simplifiedContent: '',
  learnerProfile: {
    preferredStyle: 'Visual',
    readingSpeed: 120,
    averageEngagement: 75,
    strengths: ['Pattern Recognition', 'Visual Learning'],
    needsSupport: ['Long-form Reading', 'Abstract Concepts'],
    lastUpdated: new Date().toISOString()
  },
  metrics: {
    scrollDepth: 0,
    timeOnPage: 0,
    interactionCount: 0,
    quizScores: []
  },
  detectionState: {
    gaze: 'Centered',
    posture: 'Good',
    fidgeting: 'Low',
    emotion: 'Neutral'
  },

  setUIMode: (mode) => set((state) => {
    if (mode === 'dyslexia') {
      return { 
        uiMode: mode,
        fontFamily: 'OpenDyslexic',
        fontSize: Math.max(state.fontSize, 22),
        lineSpacing: Math.max(state.lineSpacing, 1.8),
        letterSpacing: Math.max(state.letterSpacing, 1.5)
      };
    }
    if (mode === 'default') {
      return {
        uiMode: mode,
        fontFamily: 'Inter',
        fontSize: 18,
        lineSpacing: 1.5,
        letterSpacing: 0
      };
    }
    return { uiMode: mode };
  }),
  setSensoryLevel: (level) => set({ sensoryLevel: level }),
  setFontSize: (size) => set({ fontSize: size }),
  setLineSpacing: (spacing) => set({ lineSpacing: spacing }),
  setLetterSpacing: (spacing) => set({ letterSpacing: spacing }),
  setFontFamily: (font) => set({ fontFamily: font }),
  setCognitiveLoad: (load) => set({ cognitiveLoad: load }),
  setAttentionLevel: (level) => set({ attentionLevel: level }),
  setSimplifiedContent: (content) => set({ simplifiedContent: content }),
  setLearnerProfile: (profile) => set({ learnerProfile: profile }),
  updateMetrics: (newMetrics) => set((state) => ({ 
    metrics: { ...state.metrics, ...newMetrics } 
  })),
  setDetectionState: (state) => set({ detectionState: state }),
  toggleBuddy: () => set((state) => ({ isBuddyEnabled: !state.isBuddyEnabled })),
  toggleAutoSupport: () => set((state) => ({ isAutoSupportEnabled: !state.isAutoSupportEnabled })),
  toggleReadingRuler: () => set((state) => ({ isReadingRulerEnabled: !state.isReadingRulerEnabled })),
}));
