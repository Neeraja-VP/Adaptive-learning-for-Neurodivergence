import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const getApiKey = () => {
  let apiKey = process.env.GEMINI_API_KEY || '';

  if (!apiKey && typeof window !== 'undefined') {
    apiKey = localStorage.getItem('GEMINI_API_KEY') || '';
  }

  if (!apiKey && typeof window !== 'undefined' && (window as any).aistudio) {
    apiKey = (window as any).aistudio.apiKey || apiKey;
  }

  return apiKey.trim();
};

const getAI = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY. Set GEMINI_API_KEY in .env.local or click "Use My Own API Key" to provide one.');
  }
  return new GoogleGenAI({ apiKey });
};

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function extractErrorMessage(error: any): string {
  if (!error) return "Unknown error";
  if (typeof error === 'string') return error;
  if (error.error) {
    if (typeof error.error === 'string') return error.error;
    if (error.error.message) return error.error.message;
  }
  if (error.message) return error.message;
  try {
    return JSON.stringify(error);
  } catch (e) {
    return "Unknown error object";
  }
}

function isRateLimitError(error: any): boolean {
  const msg = extractErrorMessage(error).toLowerCase();
  const status = error?.status || error?.code || error?.error?.status || error?.error?.code;
  
  // Check for quota specifically - we shouldn't retry hard quota limits
  if (msg.includes('exceeded your current quota') || msg.includes('check your plan and billing details')) {
    return false; // Don't retry quota errors
  }
  
  return msg.includes('429') || 
         msg.includes('rate limit') ||
         msg.includes('too many requests') ||
         status === 429;
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      if (isRateLimitError(error) && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        console.warn(`Gemini API Rate limit hit, retrying in ${Math.round(delay)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await sleep(delay);
        continue;
      }
      
      // If we get here, it's either not a rate limit, or we're out of retries.
      // Throw a proper Error object so the UI can catch it consistently.
      const extractedMsg = extractErrorMessage(error);
      const newError = new Error(extractedMsg);
      (newError as any).originalError = error;
      throw newError;
    }
  }
  const finalMsg = extractErrorMessage(lastError);
  throw new Error(finalMsg);
}

export const geminiService = {
  async simplifyContent(content: string, style: 'bullets' | 'story' | 'simple' | 'visual', learnerProfile?: any) {
    return withRetry(async () => {
      const ai = getAI();
      const model = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Simplify the following educational content for a neurodivergent student. 
        
        Style: ${style}
        Content: ${content}
        
        Learner Profile (Cognitive Twin):
        ${learnerProfile ? JSON.stringify(learnerProfile, null, 2) : 'Standard Profile'}
        
        Personalize the simplification based on their strengths and needs. 
        - If they prefer visual learning, use highly descriptive and evocative language.
        - If they struggle with long-form reading, keep sentences short and use clear headings.
        - Focus on their strengths while supporting their needs.`,
        config: {
          systemInstruction: "You are an expert educator specializing in neurodiversity. Your goal is to make complex information accessible, engaging, and easy to process. You use the student's Cognitive Twin profile to tailor the simplification perfectly to their needs.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });
      const response = await model;
      if (!response.text) {
        throw new Error("No response from AI Buddy. Please try again.");
      }
      return response.text;
    });
  },

  async getAICompanionFeedback(studentState: any, currentTopic: string, lastMessage?: string, learnerProfile?: any) {
    return withRetry(async () => {
      const ai = getAI();
      const { attentionLevel, cognitiveLoad, detectionState } = studentState;
      const model = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The student is currently learning about: ${currentTopic}.
        
        Learner Profile (Cognitive Twin):
        ${learnerProfile ? JSON.stringify(learnerProfile, null, 2) : 'Standard Profile'}
        
        Webcam Detection Data:
        - Attention Level: ${attentionLevel}%
        - Cognitive Load: ${cognitiveLoad}%
        - Gaze: ${detectionState.gaze}
        - Posture: ${detectionState.posture}
        - Fidgeting: ${detectionState.fidgeting}
        - Emotion: ${detectionState.emotion}
        
        Your previous message was: "${lastMessage || 'None'}"
        
        Provide a short (max 2 sentences), supportive, and encouraging message as an AI Buddy. 
        IMPORTANT: Personalize the message based on their Learner Profile. 
        - If they prefer Visual learning, mention a diagram or picture.
        - If they are fast readers, acknowledge their pace.
        - Address their specific strengths or support needs if relevant.
        - Do NOT repeat the previous message.`,
        config: {
          systemInstruction: "You are 'Buddy', a friendly and supportive AI learning companion for neurodivergent students. Your tone is warm, non-judgmental, and encouraging. You use the student's Cognitive Twin profile to tailor your support perfectly to their needs.",
        }
      });
      const response = await model;
      return response.text;
    });
  },

  async getSimplerExplanation(currentMessage: string, learnerProfile?: any) {
    return withRetry(async () => {
      const ai = getAI();
      const model = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The student didn't understand this: "${currentMessage}". 
        Explain it even more simply, using very basic language and perhaps a simple analogy. 
        Keep it to 1-2 short sentences.
        
        Learner Profile (Cognitive Twin):
        ${learnerProfile ? JSON.stringify(learnerProfile, null, 2) : 'Standard Profile'}`,
        config: {
          systemInstruction: "You are Buddy, a supportive learning companion. Your goal is to explain things in the simplest way possible for a student who is struggling. You use their Cognitive Twin profile to make the explanation as accessible as possible.",
        }
      });
      const response = await model;
      return response.text;
    });
  },

  async evolveLearnerProfile(currentProfile: any, metrics: any, studentState: any) {
    return withRetry(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following student data and evolve their Cognitive Twin profile.
        
        Current Profile:
        ${JSON.stringify(currentProfile, null, 2)}
        
        Recent Metrics:
        - Scroll Depth: ${metrics.scrollDepth}%
        - Time on Page: ${metrics.timeOnPage}s
        - Interaction Count: ${metrics.interactionCount}
        - Quiz Scores: ${metrics.quizScores.join(', ')}
        
        Live State:
        - Attention: ${studentState.attentionLevel}%
        - Cognitive Load: ${studentState.cognitiveLoad}%
        - Emotion: ${studentState.detectionState.emotion}
        
        Return a NEW JSON profile that updates their strengths, needs, preferred style, and estimated reading speed.
        Be insightful. If they scroll fast but score low, they might be skimming. If they spend a long time but have high load, they might need simpler content.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              preferredStyle: { type: Type.STRING },
              readingSpeed: { type: Type.NUMBER },
              averageEngagement: { type: Type.NUMBER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              needsSupport: { type: Type.ARRAY, items: { type: Type.STRING } },
              lastUpdated: { type: Type.STRING }
            },
            required: ["preferredStyle", "readingSpeed", "averageEngagement", "strengths", "needsSupport", "lastUpdated"]
          }
        }
      });
      return JSON.parse(response.text);
    });
  },

  async generateAdaptiveQuiz(topic: string, difficulty: number, style: 'visual' | 'text', learnerProfile?: any) {
    return withRetry(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a 3-question quiz about ${topic} at difficulty level ${difficulty}/10. 
        Format: ${style === 'visual' ? 'Describe visual scenarios' : 'Text-based questions'}.
        
        Learner Profile (Cognitive Twin):
        ${learnerProfile ? JSON.stringify(learnerProfile, null, 2) : 'Standard Profile'}
        
        Personalize the questions based on their strengths and needs. 
        - If they are strong in pattern recognition, include a pattern-based question.
        - If they need support with abstract concepts, make the questions more concrete.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.INTEGER },
                hint: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer", "hint"]
            }
          }
        }
      });
      return JSON.parse(response.text);
    });
  }
};
