import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { geminiService } from '../services/gemini';

export const useCognitiveTwin = () => {
  const { metrics, updateMetrics, learnerProfile, setLearnerProfile, attentionLevel, cognitiveLoad, detectionState } = useStore();
  const lastUpdateRef = useRef<number>(Date.now());

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const depth = Math.round((window.scrollY / scrollHeight) * 100);
      updateMetrics({ scrollDepth: Math.max(metrics.scrollDepth, depth) });
    };

    const handleClick = () => {
      updateMetrics({ interactionCount: metrics.interactionCount + 1 });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('click', handleClick);

    const timer = setInterval(() => {
      updateMetrics({ timeOnPage: metrics.timeOnPage + 1 });
    }, 1000);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('click', handleClick);
      clearInterval(timer);
    };
  }, [metrics.scrollDepth, metrics.interactionCount, metrics.timeOnPage]);

  // Evolution is now manual via the CognitiveTwin component to save API quota
  const evolveProfile = async () => {
    try {
      const newProfile = await geminiService.evolveLearnerProfile(
        learnerProfile,
        metrics,
        { attentionLevel, cognitiveLoad, detectionState }
      );
      if (newProfile) {
        setLearnerProfile(newProfile);
        lastUpdateRef.current = Date.now();
      }
    } catch (error) {
      console.error("Failed to evolve cognitive twin:", error);
      throw error;
    }
  };

  return { profile: learnerProfile, metrics, evolveProfile };
};
