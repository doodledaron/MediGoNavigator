import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  onTranscriptChange: (transcript: string) => void;
  onRecordingChange?: (isRecording: boolean) => void;
  className?: string;
}

export default function VoiceRecorder({ 
  onTranscriptChange, 
  onRecordingChange, 
  className 
}: VoiceRecorderProps) {
  const { 
    isRecording, 
    transcript, 
    isSupported, 
    error, 
    startRecording, 
    stopRecording, 
    resetTranscript 
  } = useSpeechRecognition();

  useEffect(() => {
    onTranscriptChange(transcript);
  }, [transcript, onTranscriptChange]);

  useEffect(() => {
    onRecordingChange?.(isRecording);
  }, [isRecording, onRecordingChange]);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      resetTranscript();
      startRecording();
    }
  };

  if (!isSupported) {
    return (
      <div className="text-center text-gray-600">
        <p>Speech recognition is not supported in this browser</p>
        <p className="text-sm">Please use Chrome, Edge, or Safari</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center space-y-4", className)}>
      {/* Large Circular Microphone Button */}
      <div className="relative">
        <Button
          onClick={handleToggleRecording}
          className={cn(
            "w-48 h-48 rounded-full shadow-2xl transform hover:scale-105 transition-transform border-8 text-white",
            isRecording 
              ? "bg-red-500 hover:bg-red-600 border-red-200 animate-pulse" 
              : "medigo-pink-gradient border-medigo-pink-200"
          )}
          data-testid="button-voice-recorder"
        >
          {isRecording ? (
            <MicOff className="w-16 h-16" />
          ) : (
            <Mic className="w-16 h-16" />
          )}
        </Button>

        {/* Pulsing Ring Animation */}
        {isRecording && (
          <div className="absolute inset-0 w-48 h-48 border-4 border-red-400 rounded-full opacity-75 animate-pulse-ring" />
        )}
      </div>

      {/* Voice Instruction */}
      <div className="text-center max-w-xs">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          {isRecording ? "Listening..." : "Tell us what's troubling you"}
        </h2>
        <p className="text-gray-600 text-lg leading-relaxed">
          {isRecording 
            ? "Speak clearly about your symptoms" 
            : "Tap the microphone and describe your symptoms clearly. For example: \"I have chest pain since yesterday\""
          }
        </p>
      </div>

      {/* Voice Feedback */}
      {(isRecording || transcript) && (
        <div className="bg-medigo-blue-50 border border-medigo-blue-200 rounded-xl p-4 w-full max-w-sm">
          <div className="flex items-center space-x-2 mb-2">
            {isRecording && (
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            )}
            <span className="text-medigo-blue-700 font-medium">
              {isRecording ? "Listening..." : "Recorded:"}
            </span>
          </div>
          <p className="text-medigo-blue-900" data-testid="text-voice-transcript">
            "{transcript || "..."}"
          </p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 w-full max-w-sm">
          <p className="text-red-700 text-sm font-medium">{error}</p>
          <Button
            onClick={() => {
              resetTranscript();
              startRecording();
            }}
            variant="outline"
            size="sm"
            className="mt-2 text-red-600 border-red-300 hover:bg-red-50"
            data-testid="button-retry-recording"
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
