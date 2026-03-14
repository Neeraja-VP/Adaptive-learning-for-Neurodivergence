import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';

export const ReadingRuler = () => {
  const { isReadingRulerEnabled } = useStore();
  const [mouseY, setMouseY] = useState(0);

  useEffect(() => {
    if (!isReadingRulerEnabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMouseY(e.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isReadingRulerEnabled]);

  if (!isReadingRulerEnabled) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-[80] overflow-hidden"
      aria-hidden="true"
    >
      {/* Top dark overlay */}
      <div 
        className="absolute top-0 left-0 right-0 bg-black/10 backdrop-blur-[1px] transition-all duration-75 ease-out"
        style={{ height: Math.max(0, mouseY - 40) + 'px' }}
      />
      
      {/* Highlight band (transparent) */}
      <div 
        className="absolute left-0 right-0 h-[80px] border-y-2 border-indigo-400/50 bg-indigo-400/5 transition-all duration-75 ease-out"
        style={{ top: Math.max(0, mouseY - 40) + 'px' }}
      />
      
      {/* Bottom dark overlay */}
      <div 
        className="absolute bottom-0 left-0 right-0 bg-black/10 backdrop-blur-[1px] transition-all duration-75 ease-out"
        style={{ top: Math.max(0, mouseY + 40) + 'px' }}
      />
    </div>
  );
};
