import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  FileText, 
  List, 
  BookOpen, 
  Image as ImageIcon,
  ChevronRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { geminiService } from '../services/gemini';

export const ContentSimplifier = () => {
  const [originalContent, setOriginalContent] = useState('');
  const { uiMode, simplifiedContent, setSimplifiedContent, fontSize, lineSpacing, letterSpacing, learnerProfile } = useStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const typographyStyle = {
    fontSize: `${fontSize}px`,
    lineHeight: lineSpacing,
    letterSpacing: `${letterSpacing}px`
  };

  const handleSimplify = async (style: 'bullets' | 'story' | 'simple' | 'visual') => {
    if (!originalContent) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await geminiService.simplifyContent(originalContent, style, learnerProfile);
      setSimplifiedContent(result || '');
    } catch (err: any) {
      console.error(err);
      let msg = err.message || "Something went wrong. Please try again.";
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
      return;
    }

    const apiKey = window.prompt('Enter your Gemini API key:');
    if (apiKey && apiKey.trim()) {
      localStorage.setItem('GEMINI_API_KEY', apiKey.trim());
      setError(null);
    } else {
      setError('API key is missing. Please provide a valid Gemini API key.');
    }
  };

  const copyFromLesson = () => {
    const lessonText = `The Solar System consists of the Sun and everything that orbits around it. This includes the eight planets, their moons, dwarf planets, and countless small bodies such as asteroids and comets.

Inner Planets: Mercury, Venus, Earth, and Mars. These are rocky planets close to the Sun.
Outer Planets: Jupiter, Saturn, Uranus, and Neptune. These are gas giants far from the Sun.`;
    setOriginalContent(lessonText);
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
          <Sparkles className="text-indigo-600 w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Smart Content Simplifier</h2>
          <p className="text-sm text-slate-500">Transform complex text into your preferred format.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Original Content</label>
            <button 
              onClick={copyFromLesson}
              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
            >
              Copy from Current Lesson
            </button>
          </div>
          <textarea
            value={originalContent}
            onChange={(e) => setOriginalContent(e.target.value)}
            placeholder="Paste complex lesson text here..."
            className="w-full h-[600px] p-6 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-700 text-lg"
          />
          
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleSimplify('bullets')}
              className="flex flex-col items-center justify-center gap-3 p-6 bg-indigo-50 border-2 border-indigo-100 rounded-3xl hover:bg-indigo-100 hover:border-indigo-300 transition-all group"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <List className="w-7 h-7 text-indigo-600" />
              </div>
              <span className="font-black text-indigo-900">Bullet Points</span>
            </button>
            <button 
              onClick={() => handleSimplify('story')}
              className="flex flex-col items-center justify-center gap-3 p-6 bg-purple-50 border-2 border-purple-100 rounded-3xl hover:bg-purple-100 hover:border-purple-300 transition-all group"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <BookOpen className="w-7 h-7 text-purple-600" />
              </div>
              <span className="font-black text-purple-900">Story Mode</span>
            </button>
            <button 
              onClick={() => handleSimplify('simple')}
              className="flex flex-col items-center justify-center gap-3 p-6 bg-emerald-50 border-2 border-emerald-100 rounded-3xl hover:bg-emerald-100 hover:border-emerald-300 transition-all group"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7 text-emerald-600" />
              </div>
              <span className="font-black text-emerald-900">Plain Language</span>
            </button>
            <button 
              onClick={() => handleSimplify('visual')}
              className="flex flex-col items-center justify-center gap-3 p-6 bg-amber-50 border-2 border-amber-100 rounded-3xl hover:bg-amber-100 hover:border-amber-300 transition-all group"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                <ImageIcon className="w-7 h-7 text-amber-600" />
              </div>
              <span className="font-black text-amber-900">Visual Descriptions</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Simplified Version</label>
          <div 
            className="w-full h-[600px] p-8 bg-indigo-50/30 border border-indigo-100 rounded-3xl overflow-y-auto"
            style={typographyStyle}
          >
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-indigo-400 gap-2">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="text-sm font-bold">Buddy is simplifying...</p>
              </div>
            ) : error ? (
              <div className="h-full flex flex-col items-center justify-center text-rose-400 gap-4 p-8 text-center">
                <AlertCircle className="w-12 h-12" />
                <div>
                  <p className="font-bold">Simplification Failed</p>
                  <p className="text-sm mt-1 leading-relaxed">{error}</p>
                </div>
                <div className="flex flex-col gap-2 w-full max-w-[200px]">
                  <button 
                    onClick={() => handleSimplify('simple')}
                    className="w-full px-4 py-2 bg-rose-100 text-rose-700 rounded-xl text-xs font-bold hover:bg-rose-200 transition-colors"
                  >
                    Try Again
                  </button>
                  {error.includes('Quota') && (
                    <button 
                      onClick={handleSelectKey}
                      className="w-full px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                    >
                      Use My Own API Key
                    </button>
                  )}
                </div>
                {error.includes('Quota') && (
                  <p className="text-[10px] text-slate-400 mt-2">
                    Requires a paid Google Cloud project. <br />
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline">Billing Docs</a>
                  </p>
                )}
              </div>
            ) : simplifiedContent ? (
              <div className="prose prose-lg prose-indigo whitespace-pre-wrap text-slate-700" style={{ fontSize: 'inherit', lineHeight: 'inherit', letterSpacing: 'inherit' }}>
                {simplifiedContent}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-50">
                <Sparkles className="w-16 h-16" />
                <p className="text-sm font-bold">Select a style to simplify</p>
              </div>
            )}
          </div>
          
          {simplifiedContent && (
            <button className="w-full flex items-center justify-center gap-2 p-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
              Save to My Notes
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
