/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { AIBuddy } from './components/AIBuddy';
import { ReadingRuler } from './components/ReadingRuler';
import { useStore } from './store/useStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const { uiMode, sensoryLevel, fontFamily } = useStore();

  const getThemeClasses = () => {
    switch (uiMode) {
      case 'dyslexia':
        return 'tracking-wide';
      case 'adhd':
        return 'bg-slate-50 grayscale-[0.2]';
      case 'autism':
        return 'bg-stone-50 text-stone-900';
      case 'visual':
        return 'bg-indigo-50/30';
      default:
        return 'bg-slate-50';
    }
  };

  return (
    <div 
      className={cn(
        "flex h-screen overflow-hidden transition-colors duration-500",
        getThemeClasses()
      )}
      style={{ fontFamily: fontFamily === 'OpenDyslexic' ? 'OpenDyslexic, sans-serif' : fontFamily }}
    >
      <Sidebar />
      <main className="flex-1 flex flex-col relative">
        <Dashboard />
        <AIBuddy />
      </main>

      {/* Sensory Overload Filter */}
      {sensoryLevel === 'low' && (
        <div className="fixed inset-0 pointer-events-none bg-indigo-900/5 backdrop-blur-[1px] z-[100]" />
      )}
      
      {/* ADHD Focus Overlay */}
      {uiMode === 'adhd' && (
        <div className="fixed inset-0 pointer-events-none border-[40px] border-black/5 z-[90]" />
      )}

      {/* Reading Ruler */}
      <ReadingRuler />
    </div>
  );
}

