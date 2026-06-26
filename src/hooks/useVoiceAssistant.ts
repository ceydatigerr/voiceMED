import { useState, useCallback, useRef } from 'react';

interface UseVoiceAssistantProps {
  onTranscriptChange?: (transcript: string) => void;
}

export const useVoiceAssistant = ({ onTranscriptChange }: UseVoiceAssistantProps) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback(() => {
    if (isListening) return;

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.start();
      setIsListening(true);
      
      let sessionFinalTranscript = '';

      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let newFinalSegment = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          let segment = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            segment = segment.trim();
            if (segment.length > 0) {
              segment = segment.charAt(0).toUpperCase() + segment.slice(1);
              const lastChar = segment.charAt(segment.length - 1);
              if (!['.', '?', '!'].includes(lastChar)) {
                const lowerText = segment.toLowerCase();
                const isQuestion = /^(kim|ne|nerede|nasıl|neden|niye|hangi|kaç|how|what|where|why|who|when|do|does|did|is|are|can|could|would|should)\b/.test(lowerText) || 
                                   /(misin|musun|müsün|mısın|mi|mı|mu|mü)\s*$/.test(lowerText);
                segment += isQuestion ? '?' : '.';
              }
              newFinalSegment += segment + ' ';
            }
          } else {
            interimTranscript += segment;
          }
        }
        
        sessionFinalTranscript += newFinalSegment;

        if (onTranscriptChange) {
          onTranscriptChange((sessionFinalTranscript + interimTranscript).trim());
        }
      };
    } else {
      console.warn("Browser does not support speech recognition");
    }
  }, [onTranscriptChange, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  return {
    isListening,
    startListening,
    stopListening
  };
};
