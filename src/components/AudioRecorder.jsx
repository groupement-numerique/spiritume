import React, { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Mic, Square, Loader2, Play, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AudioRecorder({ onRecordingComplete }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        chunksRef.current = [];
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setAudioBlob(null);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 30) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied. Please enable permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      clearInterval(timerRef.current);
      setIsRecording(false);
    }
  };

  const handleUpload = async () => {
    if (!audioBlob) return;
    setIsUploading(true);

    try {
      // Convert blob to file
      const file = new File([audioBlob], "voice_sample.webm", { type: 'audio/webm' });
      
      // Upload to base44 storage
      const { file_url } = await base44.integrations.Core.UploadFile({ file: file });
      
      onRecordingComplete(file_url);
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload recording. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-md mx-auto p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md flex flex-col items-center gap-6">
      
      <div className="relative">
        {isRecording && (
          <div className="absolute inset-0 rounded-full animate-ping bg-red-500/20" />
        )}
        <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-500/20 text-red-500' : 'bg-indigo-500/20 text-indigo-400'}`}>
          <Mic className={`w-8 h-8 ${isRecording ? 'animate-pulse' : ''}`} />
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-xl font-serif font-medium text-white">Voice Sample</h3>
        <p className="text-sm text-slate-400">
          {isRecording ? "Recording... Speak naturally about your day." : audioBlob ? "Recording complete." : "Record for 30 seconds to analyze prosody."}
        </p>
        <div className="font-mono text-2xl text-white font-light tracking-wider">
          {formatTime(recordingTime)} <span className="text-slate-600 text-sm">/ 0:30</span>
        </div>
      </div>

      <div className="flex gap-4 w-full justify-center">
        {!isRecording && !audioBlob && (
          <Button onClick={startRecording} className="bg-white text-slate-900 hover:bg-slate-200 rounded-full px-8">
            Start Recording
          </Button>
        )}

        {isRecording && (
          <Button onClick={stopRecording} variant="destructive" className="rounded-full px-8">
            <Square className="w-4 h-4 mr-2" /> Stop
          </Button>
        )}

        {audioBlob && !isUploading && (
          <>
            <Button onClick={() => setAudioBlob(null)} variant="ghost" className="text-slate-400 hover:text-white rounded-full">
              <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
            <Button onClick={handleUpload} className="bg-indigo-600 hover:bg-indigo-500 rounded-full px-8">
              Next Step
            </Button>
          </>
        )}

        {isUploading && (
          <Button disabled className="bg-indigo-600/50 text-white rounded-full px-8">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...
          </Button>
        )}
      </div>
    </div>
  );
}