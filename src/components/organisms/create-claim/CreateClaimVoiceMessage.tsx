'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Trash2 } from 'lucide-react';

import { RegionFailure } from '@/components/molecules/SituationState';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const MAX_SECONDS = 120;
const MIN_SECONDS = 1;

export type VoiceMessage = {
  url: string;
  durationSeconds: number;
};

type FailureKind = 'record' | 'microphone' | null;

function formatClock(seconds: number) {
  const total = Math.min(MAX_SECONDS, Math.max(0, Math.round(seconds)));
  const minutes = Math.floor(total / 60);
  const remain = total % 60;
  return `${minutes}:${String(remain).padStart(2, '0')}`;
}

export function sampleVoiceMessage(): VoiceMessage {
  const durationSeconds = 4;
  const sampleRate = 8000;
  const samples = sampleRate * durationSeconds;
  const data = new Uint8Array(44 + samples * 2);
  const view = new DataView(data.buffer);
  const write = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };

  write(0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, samples * 2, true);

  for (let index = 0; index < samples; index += 1) {
    const time = index / sampleRate;
    const attack = Math.min(1, time / 0.04);
    const release = time > durationSeconds - 0.08 ? (durationSeconds - time) / 0.08 : 1;
    const sample = Math.sin(2 * Math.PI * 440 * time) * 0.18 * attack * release;
    view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true);
  }

  return {
    url: URL.createObjectURL(new Blob([data], { type: 'audio/wav' })),
    durationSeconds,
  };
}

export function VoiceMessagePlayback({ message }: { message: VoiceMessage }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const audio = new Audio(message.url);
    audioRef.current = audio;
    const onTime = () => setCurrent(audio.currentTime || 0);
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audioRef.current = null;
    };
  }, [message.url]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }
    void audio.play().then(() => setPlaying(true));
  };

  const progress = message.durationSeconds > 0 ? Math.min(1, current / message.durationSeconds) : 0;

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-8 rounded-[6px]"
        aria-label={playing ? 'Pause voice record' : 'Play voice record'}
        onClick={toggle}
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </Button>
      <div
        className="bg-muted h-1 min-w-16 flex-1 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label="Voice record playback"
      >
        <div className="h-full bg-[#6841e6]" style={{ width: `${progress * 100}%` }} />
      </div>
      <p className="text-xs text-pagination-text-muted tabular-nums">
        {playing ? `${formatClock(current)} / ` : ''}
        {formatClock(message.durationSeconds)}
      </p>
    </div>
  );
}

export function CreateClaimVoiceMessage({
  value,
  onChange,
  onRecordingChange,
  recordShouldFail = false,
  startWithSample = false,
}: {
  value: VoiceMessage | null;
  onChange: (message: VoiceMessage | null) => void;
  onRecordingChange?: (recording: boolean) => void;
  recordShouldFail?: boolean;
  startWithSample?: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState<string | null>(null);
  const [failure, setFailure] = useState<FailureKind>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const discardRef = useRef(false);
  const stoppingRef = useRef(false);
  const busyRef = useRef(false);
  const allowNextRef = useRef(false);
  const sampleReadyRef = useRef(false);
  const aliveRef = useRef(true);
  const valueRef = useRef(value);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    onRecordingChange?.(recording);
  }, [onRecordingChange, recording]);

  useEffect(() => {
    if (!startWithSample || sampleReadyRef.current) return;
    sampleReadyRef.current = true;
    onChange(sampleVoiceMessage());
  }, [onChange, startWithSample]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      discardRef.current = true;
      if (timerRef.current != null) window.clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const finishRecording = () => {
    const recorder = recorderRef.current;
    const startedAt = startedAtRef.current;
    const previous = valueRef.current;
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
    stoppingRef.current = false;
    busyRef.current = false;
    if (!aliveRef.current || discardRef.current) return;

    const durationSeconds = (Date.now() - startedAt) / 1000;
    setRecording(false);
    if (durationSeconds < MIN_SECONDS) {
      setStatus('That recording was too short. Record it again.');
      setElapsed(0);
      return;
    }

    const blob = new Blob(chunksRef.current, { type: recorder?.mimeType || 'audio/webm' });
    const next = {
      url: URL.createObjectURL(blob),
      durationSeconds: Math.min(MAX_SECONDS, durationSeconds),
    };
    if (previous && previous.url !== next.url) URL.revokeObjectURL(previous.url);
    onChange(next);
    setStatus(durationSeconds >= MAX_SECONDS ? 'Recording stopped at 2 minutes.' : null);
    setElapsed(0);
  };

  const stopRecording = () => {
    if (stoppingRef.current) return;
    stoppingRef.current = true;
    const recorder = recorderRef.current;
    if (recorder && recorder.state === 'recording') {
      recorder.stop();
      return;
    }
    finishRecording();
  };

  const beginRecording = async () => {
    if (recordShouldFail && !allowNextRef.current) {
      setFailure('record');
      return;
    }
    allowNextRef.current = false;
    if (busyRef.current || stoppingRef.current) return;
    busyRef.current = true;
    setPreparing(true);
    setStatus(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      busyRef.current = false;
      setPreparing(false);
      setFailure('microphone');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : undefined;
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      discardRef.current = false;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => finishRecording();
      recorderRef.current = recorder;
      streamRef.current = stream;
      startedAtRef.current = Date.now();
      setPreparing(false);
      setElapsed(0);
      setRecording(true);
      recorder.start();
      timerRef.current = window.setInterval(() => {
        const nextElapsed = (Date.now() - startedAtRef.current) / 1000;
        setElapsed(nextElapsed);
        if (nextElapsed >= MAX_SECONDS) stopRecording();
      }, 200);
    } catch {
      if (!aliveRef.current) return;
      busyRef.current = false;
      setPreparing(false);
      setFailure('microphone');
    }
  };

  const retryFailedRecording = () => {
    setFailure(null);
    allowNextRef.current = true;
    void beginRecording();
  };

  const deleteRecording = () => {
    if (value) URL.revokeObjectURL(value.url);
    onChange(null);
    setStatus(null);
  };

  const controlClass = 'h-8 rounded-[6px] px-3';

  return (
    <div className="flex flex-col gap-2">
      {recording ? (
        <div className="flex flex-wrap items-center gap-2" role="status">
          <span className="size-2 shrink-0 rounded-full bg-red-600 motion-safe:animate-pulse" aria-hidden />
          <p className="text-sm font-medium text-pagination-text">
            Recording
            <span className="ml-2 font-normal text-pagination-text-muted">{formatClock(elapsed)}</span>
          </p>
          <Button type="button" variant="outline" className={controlClass} onClick={stopRecording}>
            Stop
          </Button>
        </div>
      ) : value ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-56 max-w-full">
            <VoiceMessagePlayback message={value} />
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-[6px]"
                aria-label="Re-record"
                disabled={preparing}
                onClick={() => void beginRecording()}
              >
                <Mic className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Re-record</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-[6px]"
                aria-label="Delete voice record"
                onClick={deleteRecording}
              >
                <Trash2 className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete</TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className={`${controlClass} w-fit self-start`}
          disabled={preparing}
          onClick={() => void beginRecording()}
        >
          <Mic className="size-4" />
          Record
        </Button>
      )}
      {status ? (
        <p className="text-sm text-pagination-text" role="status">
          {status}
        </p>
      ) : null}

      <Dialog open={failure != null} onOpenChange={(open) => !open && setFailure(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader className="sr-only">
            <DialogTitle>
              {failure === 'microphone' ? 'Microphone isn’t available' : 'Voice record didn’t record'}
            </DialogTitle>
            <DialogDescription>
              {failure === 'microphone'
                ? 'Allow the microphone in the browser, then try again.'
                : 'The voice record didn’t record because of an error. Nothing was saved.'}
            </DialogDescription>
          </DialogHeader>
          <RegionFailure
            title={failure === 'microphone' ? 'Microphone isn’t available' : 'Voice record didn’t record'}
            description={
              failure === 'microphone'
                ? 'Allow the microphone in the browser, then try again.'
                : 'The voice record didn’t record because of an error. Nothing was saved.'
            }
            onRetry={failure === 'record' ? retryFailedRecording : () => setFailure(null)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
