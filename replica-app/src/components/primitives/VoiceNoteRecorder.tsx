'use client';

import { forwardRef, useState, useRef, useEffect, HTMLAttributes } from 'react';
import { Mic, MicOff, X, Send, Trash2, Play, Pause, Volume2, VolumeX, Waveform } from 'lucide-react';
import { Button } from './Button';

export type VoiceNoteVariant = 'inline' | 'full';

export interface VoiceNoteRecorderProps extends HTMLAttributes<HTMLDivElement> {
  variant?: VoiceNoteVariant;
  maxDuration?: number;
  onSend?: (audioBlob: Blob, duration: number) => void;
  onCancel?: () => void;
  disabled?: boolean;
  className?: string;
}

interface WaveformBarProps {
  height: number;
  index: number;
  isRecording: boolean;
}

function WaveformBar({ height, index, isRecording }: WaveformBarProps) {
  return (
    <div
      className={`
        w-1 rounded bg-accent transition-all duration-75
        ${isRecording ? 'animate-waveform' : ''}
      `}
      style={{
        height: `${Math.max(4, height)}px`,
        animationDelay: `${index * 50}ms`,
      }}
      aria-hidden="true"
    />
  );
}

function WaveformVisualizer({
  isRecording,
  audioContext,
  analyser,
  className = '',
}: {
  isRecording: boolean;
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyser || !isRecording) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);

      if (!isRecording) return;

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = canvas.width / 32;
      let x = 0;

      for (let i = 0; i < 32; i++) {
        const value = dataArray[i] / 255;
        const barHeight = Math.max(4, value * canvas.height * 0.8);

        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        gradient.addColorStop(0, 'hsl(var(--color-accent-hsl) / 0.9)');
        gradient.addColorStop(1, 'hsl(var(--color-accent-hsl) / 0.4)');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);

        x += barWidth;
      }
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRecording, analyser, canvasRef.current?.width, canvasRef.current?.height]);

  return (
    <canvas
      ref={canvasRef}
      className={`
        w-full h-16 bg-transparent
        ${className}
      `}
      aria-hidden="true"
      style={{ width: '100%', height: '64px' }}
    />
  );
}

export const VoiceNoteRecorder = forwardRef<HTMLDivElement, VoiceNoteRecorderProps>(
  (
    {
      variant = 'inline',
      maxDuration = 60,
      onSend,
      onCancel,
      disabled = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const [state, setState] = useState<'idle' | 'recording' | 'preview' | 'sending'>('idle');
    const [duration, setDuration] = useState(0);
    const [waveformData, setWaveformData] = useState<number[]>([]);
    const [playbackProgress, setPlaybackProgress] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    const [trimStart, setTrimStart] = useState(0);
    const [trimEnd, setTrimEnd] = useState(1);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const durationIntervalRef = useRef<NodeJS.Timeout>();
    const playbackIntervalRef = useRef<NodeJS.Timeout>();
    const audioRef = useRef<HTMLAudioElement>(null);
    const waveformAnimationRef = useRef<number>();

    const isInline = variant === 'inline';

    const generateMockWaveform = () => {
      const bars = 32;
      return Array.from({ length: bars }, () => Math.random() * 0.8 + 0.2);
    };

    const startRecording = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        streamRef.current = stream;
        audioChunksRef.current = [];

        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        source.connect(analyser);
        analyserRef.current = analyser;

        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus',
        });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);

          if (audioRef.current) {
            audioRef.current.src = audioUrl;
          }

          setState('preview');
          setTrimEnd(1);
          setPlaybackProgress(0);
        };

        mediaRecorder.start(100);
        setState('recording');
        setDuration(0);
        setWaveformData(generateMockWaveform());

        durationIntervalRef.current = setInterval(() => {
          setDuration((prev) => {
            const next = prev + 1;
            if (next >= maxDuration) {
              stopRecording();
              return maxDuration;
            }
            return next;
          });
        }, 1000);

        waveformAnimationRef.current = requestAnimationFrame(function animateWaveform() {
          if (state !== 'recording') return;

          const analyser = analyserRef.current;
          if (analyser) {
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(dataArray);

            const newWaveform = Array.from({ length: 32 }, (_, i) => {
              const value = dataArray[i] / 255;
              return Math.max(0.1, value);
            });
            setWaveformData(newWaveform);
          }

          waveformAnimationRef.current = requestAnimationFrame(animateWaveform);
        });
      } catch (error) {
        console.error('Failed to start recording:', error);
      }
    };

    const stopRecording = () => {
      if (mediaRecorderRef.current && state === 'recording') {
        mediaRecorderRef.current.stop();
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      if (waveformAnimationRef.current) {
        cancelAnimationFrame(waveformAnimationRef.current);
      }
    };

    const cancelRecording = () => {
      stopRecording();
      setState('idle');
      setDuration(0);
      setWaveformData([]);
      onCancel?.();
    };

    const handleSend = () => {
      if (state === 'preview' && audioRef.current?.src && onSend) {
        setState('sending');

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const trimmedDuration = duration * (trimEnd - trimStart);

        setTimeout(() => {
          onSend(audioBlob, trimmedDuration);
          resetRecorder();
        }, 500);
      }
    };

    const resetRecorder = () => {
      setState('idle');
      setDuration(0);
      setWaveformData([]);
      setPlaybackProgress(0);
      setIsPlaying(false);
      setTrimStart(0);
      setTrimEnd(1);
      audioChunksRef.current = [];

      if (audioRef.current?.src) {
        URL.revokeObjectURL(audioRef.current.src);
        audioRef.current.src = '';
      }
    };

    const togglePlayback = () => {
      if (!audioRef.current) return;

      if (isPlaying) {
        audioRef.current.pause();
        if (playbackIntervalRef.current) {
          clearInterval(playbackIntervalRef.current);
        }
        setIsPlaying(false);
      } else {
        audioRef.current.currentTime = duration * trimStart;
        audioRef.current.volume = volume;
        audioRef.current.play();
        setIsPlaying(true);

        playbackIntervalRef.current = setInterval(() => {
          if (!audioRef.current) return;

          const currentTime = audioRef.current.currentTime;
          const startTime = duration * trimStart;
          const endTime = duration * trimEnd;
          const progress = (currentTime - startTime) / (endTime - startTime);

          setPlaybackProgress(Math.max(0, Math.min(1, progress)));

          if (currentTime >= endTime || audioRef.current.ended) {
            audioRef.current.pause();
            audioRef.current.currentTime = startTime;
            setIsPlaying(false);
            setPlaybackProgress(0);
            if (playbackIntervalRef.current) {
              clearInterval(playbackIntervalRef.current);
            }
          }
        }, 100);
      }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVolume = parseFloat(e.target.value);
      setVolume(newVolume);
      if (audioRef.current) {
        audioRef.current.volume = newVolume;
      }
    };

    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    useEffect(() => {
      return () => {
        if (durationIntervalRef.current) clearInterval(durationIntervalRef.current);
        if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current);
        if (waveformAnimationRef.current) cancelAnimationFrame(waveformAnimationRef.current);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        if (audioRef.current?.src) {
          URL.revokeObjectURL(audioRef.current.src);
        }
      };
    }, []);

    if (isInline) {
      return (
        <div
          ref={ref}
          className={`
            flex items-center gap-2
            ${disabled ? 'opacity-50' : ''}
            ${className}
          `}
          {...props}
        >
          {state === 'idle' ? (
            <Button
              variant="ghost"
              size="icon-md"
              onClick={startRecording}
              disabled={disabled}
              aria-label="Record voice message"
              className="text-text-muted hover:text-accent hover:bg-accent-soft"
            >
              <Mic className="h-5 w-5" aria-hidden="true" />
            </Button>
          ) : state === 'recording' ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Button
                variant="danger"
                size="icon-md"
                onClick={stopRecording}
                disabled={disabled}
                aria-label={`Recording, ${formatTime(duration)}, tap to stop`}
                className="animate-pulse-subtle"
              >
                <MicOff className="h-5 w-5" aria-hidden="true" />
              </Button>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="flex items-end gap-1 h-8 flex-1" aria-hidden="true">
                  {waveformData.map((height, index) => (
                    <WaveformBar key={index} height={height * 40} index={index} isRecording />
                  ))}
                </div>
                <span className="text-sm font-mono text-text-muted whitespace-nowrap" aria-live="polite">
                  {formatTime(duration)}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon-md"
                onClick={cancelRecording}
                disabled={disabled}
                aria-label="Cancel recording"
                className="text-text-muted hover:text-danger hover:bg-danger-soft"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          ) : state === 'preview' ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Button
                variant="ghost"
                size="icon-md"
                onClick={togglePlayback}
                disabled={disabled}
                aria-label={isPlaying ? 'Pause playback' : 'Play voice message'}
                className="text-text-muted hover:text-accent hover:bg-accent-soft"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="relative h-8 flex-1" aria-hidden="true">
                  <div className="absolute top-0 bottom-0 left-0 right-0 bg-border/30 rounded-full" />
                  <div
                    className="absolute top-0 bottom-0 left-0 bg-accent rounded-full transition-all duration-75"
                    style={{ width: `${playbackProgress * 100}%` }}
                  />
                  {waveformData.map((height, index) => (
                    <div
                      key={index}
                      className="absolute bottom-0 w-1 rounded bg-text-muted/30"
                      style={{
                        left: `${(index / waveformData.length) * 100}%`,
                        height: `${height * 100}%`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-sm font-mono text-text-muted whitespace-nowrap">
                  {formatTime(duration * trimStart)} / {formatTime(duration * trimEnd)}
                </span>
              </div>
              <Button
                variant="primary"
                size="icon-md"
                onClick={handleSend}
                disabled={disabled || state === 'sending'}
                aria-label={state === 'sending' ? 'Sending...' : 'Send voice message'}
                className="text-on-accent"
              >
                {state === 'sending' ? (
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-5 w-5" aria-hidden="true" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon-md"
                onClick={cancelRecording}
                disabled={disabled}
                aria-label="Delete recording"
                className="text-text-muted hover:text-danger hover:bg-danger-soft"
              >
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-recorder-title"
        className={`
          fixed inset-0 z-50 flex items-end
          ${className}
        `}
        {...props}
      >
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          onClick={cancelRecording}
          aria-hidden="true"
        />

        <div className="relative w-full bg-surface rounded-t-2xl shadow-pop animate-slide-up max-h-[85vh] overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 id="voice-recorder-title" className="text-lg font-semibold text-text">
              Voice Message
            </h2>
            <Button
              variant="ghost"
              size="icon-md"
              onClick={cancelRecording}
              disabled={disabled || state === 'sending'}
              aria-label="Close"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>

          <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {state === 'idle' && (
              <div className="flex flex-col items-center gap-6 py-8">
                <div className="relative">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-20 h-20 rounded-full"
                    onClick={startRecording}
                    disabled={disabled}
                    aria-label="Record voice message"
                  >
                    <Mic className="h-8 w-8" aria-hidden="true" />
                  </Button>
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-surface text-text-xs font-medium rounded-full whitespace-nowrap shadow-card">
                    Tap to record
                  </span>
                </div>
                <p className="text-text-muted text-center max-w-xs">
                  Record a voice message up to {maxDuration} seconds
                </p>
              </div>
            )}

            {state === 'recording' && (
              <div className="flex flex-col items-center gap-6 py-4">
                <div className="flex items-center gap-4" aria-live="polite">
                  <div className="flex items-end gap-2 h-20" aria-hidden="true">
                    {waveformData.map((height, index) => (
                      <WaveformBar key={index} height={height * 80} index={index} isRecording />
                    ))}
                  </div>
                  <span className="text-3xl font-mono text-accent tabular-nums" aria-label={`Recording for ${formatTime(duration)}`}>
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <Button
                    variant="danger"
                    size="lg"
                    className="w-14 h-14 rounded-full animate-pulse-subtle"
                    onClick={stopRecording}
                    disabled={disabled}
                    aria-label={`Stop recording at ${formatTime(duration)}`}
                  >
                    <MicOff className="h-7 w-7" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    className="w-14 h-14 rounded-full"
                    onClick={cancelRecording}
                    disabled={disabled}
                    aria-label="Cancel recording"
                  >
                    <X className="h-7 w-7" aria-hidden="true" />
                  </Button>
                </div>

                <p className="text-text-muted text-center">
                  Speak now... max {maxDuration} seconds
                </p>
              </div>
            )}

            {state === 'preview' && (
              <div className="space-y-4">
                <div className="relative h-24 bg-surface-elevated rounded-xl overflow-hidden">
                  <WaveformVisualizer
                    isRecording={false}
                    audioContext={audioContextRef.current}
                    analyser={analyserRef.current}
                    className="w-full h-full"
                  />

                  <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-14 h-14 rounded-full"
                      onClick={togglePlayback}
                      disabled={disabled}
                      aria-label={isPlaying ? 'Pause playback' : 'Play voice message'}
                    >
                      {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7" />}
                    </Button>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/60 to-transparent" aria-hidden="true">
                    <div
                      className="absolute bottom-0 left-0 h-full bg-accent/50 transition-all duration-75"
                      style={{ width: `${playbackProgress * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">{formatTime(duration * trimStart)}</span>
                  <span className="text-text-muted">{formatTime(duration * trimEnd)}</span>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-3 text-sm text-text-muted" htmlFor="trim-start">
                    <span className="w-16">Start</span>
                    <input
                      id="trim-start"
                      type="range"
                      min="0"
                      max="100"
                      value={trimStart * 100}
                      onChange={(e) => setTrimStart(parseFloat(e.target.value) / 100)}
                      className="flex-1 h-2 bg-border rounded-full appearance-none accent-accent"
                      disabled={disabled}
                    />
                    <span className="w-16 text-right font-mono">{formatTime(duration * trimStart)}</span>
                  </label>
                  <label className="flex items-center gap-3 text-sm text-text-muted" htmlFor="trim-end">
                    <span className="w-16">End</span>
                    <input
                      id="trim-end"
                      type="range"
                      min="0"
                      max="100"
                      value={trimEnd * 100}
                      onChange={(e) => setTrimEnd(parseFloat(e.target.value) / 100)}
                      className="flex-1 h-2 bg-border rounded-full appearance-none accent-accent"
                      disabled={disabled}
                    />
                    <span className="w-16 text-right font-mono">{formatTime(duration * trimEnd)}</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <Volume2 className="h-5 w-5 text-text-muted" aria-hidden="true" />
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="flex-1 h-2 bg-border rounded-full appearance-none accent-accent"
                    disabled={disabled}
                    aria-label="Playback volume"
                  />
                  <VolumeX className="h-5 w-5 text-text-muted" aria-hidden="true" />
                </div>

                <audio
                  ref={audioRef}
                  preload="metadata"
                  onLoadedMetadata={() => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = duration * trimStart;
                    }
                  }}
                />
              </div>
            )}

            {state === 'sending' && (
              <div className="flex flex-col items-center gap-4 py-8">
                <div className="w-16 h-16 border-4 border-border border-t-accent rounded-full animate-spin" aria-hidden="true" />
                <p className="text-text">Sending voice message...</p>
              </div>
            )}
          </div>

          {(state === 'preview' || state === 'recording') && (
            <div className="flex gap-3 p-4 border-t border-border bg-surface/50 backdrop-blur-sm">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={state === 'recording' ? stopRecording : cancelRecording}
                disabled={disabled || state === 'sending'}
              >
                {state === 'recording' ? 'Stop' : 'Cancel'}
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                onClick={state === 'preview' ? handleSend : undefined}
                disabled={disabled || state === 'sending' || state === 'recording'}
              >
                {state === 'sending' ? 'Sending...' : 'Send'}
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }
);

VoiceNoteRecorder.displayName = 'VoiceNoteRecorder';

export interface VoiceNoteRecorderSkeletonProps {
  variant?: VoiceNoteVariant;
  className?: string;
}

export function VoiceNoteRecorderSkeleton({ variant = 'inline', className = '' }: VoiceNoteRecorderSkeletonProps) {
  return (
    <div className={`animate-pulse ${className}`} aria-label="Loading voice recorder" aria-hidden="true">
      {variant === 'inline' ? (
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-surface-elevated" />
          <div className="flex-1 h-10 bg-surface-elevated rounded-lg" />
        </div>
      ) : (
        <div className="fixed inset-0 z-50 flex items-end">
          <div className="w-full bg-surface rounded-t-2xl shadow-pop max-h-[85vh]">
            <div className="h-12 bg-surface-elevated rounded-t-2xl" />
            <div className="p-4 space-y-4">
              <div className="h-32 bg-surface-elevated rounded-xl" />
              <div className="h-8 bg-surface-elevated rounded" />
              <div className="h-8 bg-surface-elevated rounded" />
              <div className="h-8 bg-surface-elevated rounded" />
            </div>
            <div className="h-14 bg-surface-elevated" />
          </div>
        </div>
      )}
    </div>
  );
}