
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';

const VoiceView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const createBlob = (data: Float32Array) => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  const startVoice = async () => {
    try {
      setStatus('connecting');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('listening');
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message) => {
            if (message.serverContent?.outputTranscription) {
              setTranscript(prev => prev + ' ' + message.serverContent?.outputTranscription?.text);
            }

            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              setStatus('speaking');
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setStatus('listening');
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error("Live Audio Error:", e);
            stopVoice();
          },
          onclose: () => stopVoice()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: 'You are Eon, a private real-time assistant. Be helpful, concise, and friendly.',
          outputAudioTranscription: {}
        }
      });

      sessionRef.current = await sessionPromise;
      setIsActive(true);
    } catch (e) {
      console.error("Voice start failed:", e);
      setStatus('idle');
    }
  };

  const stopVoice = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => s.stop());
    sourcesRef.current.clear();
    setIsActive(false);
    setStatus('idle');
    setTranscript('');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-950">
      <div className="max-w-2xl w-full flex flex-col items-center space-y-12">
        <div className="relative">
          {/* Animated Rings */}
          {isActive && (
            <>
              <div className="absolute inset-0 bg-blue-500/20 rounded-full animate-ping scale-150"></div>
              <div className="absolute inset-0 bg-emerald-500/10 rounded-full animate-ping scale-[2] delay-300"></div>
            </>
          )}
          
          <div className={`w-48 h-48 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 z-10 relative border-4 ${
            status === 'speaking' ? 'bg-blue-600 border-blue-400 scale-110' :
            status === 'listening' ? 'bg-emerald-600 border-emerald-400 scale-105' :
            status === 'connecting' ? 'bg-amber-600 border-amber-400 animate-pulse' :
            'bg-gray-800 border-gray-700'
          }`}>
            <span className="text-7xl">
              {status === 'speaking' ? '🗣️' : 
               status === 'listening' ? '👂' : 
               status === 'connecting' ? '⌛' : 
               '🎙️'}
            </span>
          </div>
        </div>

        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold">Aura Voice</h2>
          <p className={`text-sm uppercase tracking-widest font-bold ${
            status === 'speaking' ? 'text-blue-400' :
            status === 'listening' ? 'text-emerald-400' :
            status === 'connecting' ? 'text-amber-400' :
            'text-gray-500'
          }`}>
            {status === 'idle' ? 'Ready to speak' : status}
          </p>
        </div>

        <div className="w-full bg-gray-900/50 border border-gray-800 rounded-3xl p-6 min-h-[120px] max-h-[200px] overflow-y-auto">
          {transcript ? (
            <p className="text-gray-300 leading-relaxed italic">"{transcript}"</p>
          ) : (
            <p className="text-gray-600 text-center py-8">Voice transcripts will appear here in real-time...</p>
          )}
        </div>

        <button
          onClick={isActive ? stopVoice : startVoice}
          className={`px-12 py-4 rounded-full font-bold text-lg transition-all shadow-xl active:scale-95 ${
            isActive ? 'bg-red-500 hover:bg-red-400 text-white' : 'bg-gradient-to-r from-blue-600 to-emerald-600 hover:opacity-90 text-white'
          }`}
        >
          {isActive ? 'Stop Session' : 'Start Aura Session'}
        </button>
        
        <p className="text-xs text-gray-500">
          This uses raw PCM audio streaming. No recordings are saved on the server.
        </p>
      </div>
    </div>
  );
};

export default VoiceView;
