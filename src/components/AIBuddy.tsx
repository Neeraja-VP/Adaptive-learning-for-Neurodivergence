import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Sparkles, HelpCircle } from 'lucide-react';
import { geminiService } from '../services/gemini';

export const AIBuddy = () => {
  const { isBuddyEnabled, isAutoSupportEnabled, toggleAutoSupport, attentionLevel, cognitiveLoad, detectionState, simplifiedContent, learnerProfile, name } = useStore();
  const [message, setMessage] = useState(`Hi ${name}! I'm Buddy. I'm here to help you learn today!`);
  const [isTyping, setIsTyping] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const lastMessageRef = useRef<string>("");
  const lastSpokenTimeRef = useRef<number>(0);
  const stateRef = useRef({ attentionLevel, cognitiveLoad, detectionState, learnerProfile });

  // Keep stateRef updated
  useEffect(() => {
    stateRef.current = { attentionLevel, cognitiveLoad, detectionState, learnerProfile };
  }, [attentionLevel, cognitiveLoad, detectionState, learnerProfile]);

  const speak = (text: string) => {
    if (!text) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      lastSpokenTimeRef.current = Date.now();
    }
  };

  const handleExplainSimpler = async () => {
    setIsTyping(true);
    try {
      const simpler = await geminiService.getSimplerExplanation(message, learnerProfile);
      if (simpler) {
        setMessage(simpler);
        speak(simpler);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (!isBuddyEnabled || !isAutoSupportEnabled) return;

    const checkState = async () => {
      const { attentionLevel: currentAttention, cognitiveLoad: currentLoad, detectionState: currentState, learnerProfile: currentProfile } = stateRef.current;
      
      // Cooldown: Don't speak more than once every 120 seconds to avoid frustration and save quota
      const now = Date.now();
      const cooldownPeriod = 120000; 
      const isCoolingDown = now - lastSpokenTimeRef.current < cooldownPeriod;

      // Trigger feedback if attention is EXTREMELY low OR if specific states are detected
      if (currentAttention < 30 || currentState.gaze !== 'Centered' || currentState.emotion === 'Frustrated') {
        // If we are already speaking or just spoke, don't trigger a new one yet
        if (isCoolingDown) return;

        setIsTyping(true);
        try {
          const feedback = await geminiService.getAICompanionFeedback(
            { attentionLevel: currentAttention, cognitiveLoad: currentLoad, detectionState: currentState },
            "The Solar System",
            lastMessageRef.current, // Pass last message to avoid repetition
            currentProfile // Pass learner profile for personalization
          );
          
          const newMsg = feedback || "Hey, let's try to focus on this part together!";
          
          // Only update and speak if it's actually a different message
          if (newMsg !== lastMessageRef.current) {
            setMessage(newMsg);
            lastMessageRef.current = newMsg;
            setIsTyping(false);
            setShowBubble(true);
            
            // Automatically speak if attention is very low or user seems frustrated
            if (currentAttention < 20 || currentState.emotion === 'Frustrated') {
              speak(newMsg);
            }
          } else {
            setIsTyping(false);
          }
        } catch (error) {
          console.error("Buddy feedback failed:", error);
          setIsTyping(false);
        }
      }
    };

    const interval = setInterval(checkState, 60000);
    return () => clearInterval(interval);
  }, [isBuddyEnabled, isAutoSupportEnabled]); // Only reset if buddy or auto-support is toggled

  if (!isBuddyEnabled) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white p-4 rounded-3xl shadow-xl border border-indigo-100 max-w-xs relative"
          >
            <button 
              onClick={() => setShowBubble(false)}
              className="absolute -top-2 -right-2 bg-slate-100 p-1 rounded-full text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
            <div className="flex gap-3">
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center transition-colors ${isSpeaking ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-600'}`}>
                <Sparkles className="text-white w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-600 mb-1">Buddy</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {isTyping ? "Thinking..." : message}
                </p>
              </div>
            </div>
            
            <div className="mt-4 pt-3 border-t border-slate-50 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Auto-Support</span>
                <button 
                  onClick={toggleAutoSupport}
                  className={`w-8 h-4 rounded-full transition-colors relative ${isAutoSupportEnabled ? 'bg-indigo-600' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isAutoSupportEnabled ? 'left-4.5' : 'left-0.5'}`} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={handleExplainSimpler}
                  className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg hover:bg-indigo-100 transition-colors"
                >
                  Explain simpler
                </button>
                <button 
                  onClick={() => speak(message)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-lg transition-colors ${isSpeaking ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                >
                  {isSpeaking ? "Speaking..." : "Read aloud"}
                </button>
                {simplifiedContent && (
                  <button 
                    onClick={() => speak(simplifiedContent)}
                    className="text-[10px] font-bold bg-purple-50 text-purple-600 px-2 py-1 rounded-lg hover:bg-purple-100 transition-colors flex items-center gap-1"
                  >
                    <HelpCircle className="w-3 h-3" />
                    Read Simplified Text
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowBubble(!showBubble)}
        className="w-16 h-16 bg-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white ring-4 ring-white"
      >
        <MessageSquare className="w-8 h-8" />
      </motion.button>
    </div>
  );
};
