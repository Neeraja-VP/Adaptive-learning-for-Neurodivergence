import React from 'react';
import { useStore } from '../store/useStore';
import { Type, AlignLeft, LetterText } from 'lucide-react';

export const TypographyControls = () => {
  const { fontSize, setFontSize, lineSpacing, setLineSpacing, letterSpacing, setLetterSpacing, fontFamily, setFontFamily } = useStore();

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
        <Type className="w-4 h-4" />
        Text Settings
      </h3>

      <div className="space-y-4">
        {/* Font Family */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-600 uppercase">Font Style</label>
          </div>
          <select 
            value={fontFamily} 
            onChange={(e) => setFontFamily(e.target.value)}
            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="Inter">Inter (Default)</option>
            <option value="OpenDyslexic">OpenDyslexic</option>
            <option value="Comic Sans MS">Comic Sans</option>
            <option value="Arial">Arial</option>
          </select>
        </div>

        {/* Font Size */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-600 uppercase">Font Size</label>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{fontSize}px</span>
          </div>
          <input 
            type="range" 
            min="12" 
            max="32" 
            value={fontSize} 
            onChange={(e) => setFontSize(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Line Spacing */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
              <AlignLeft className="w-3 h-3" />
              Line Spacing
            </label>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{lineSpacing}x</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="3" 
            step="0.1"
            value={lineSpacing} 
            onChange={(e) => setLineSpacing(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Letter Spacing */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-slate-600 uppercase flex items-center gap-1">
              <LetterText className="w-3 h-3" />
              Text Spacing
            </label>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">{letterSpacing}px</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="10" 
            step="0.5"
            value={letterSpacing} 
            onChange={(e) => setLetterSpacing(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-50">
        <p className="text-[10px] text-slate-400 leading-tight">
          Adjust these settings to make reading more comfortable for your specific needs.
        </p>
      </div>
    </div>
  );
};
