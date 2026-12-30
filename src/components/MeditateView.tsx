import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { BREATHING_PATTERNS, BreathingPattern, CURATED_PRESETS, PresetMix } from '../data/sounds';

interface MeditateViewProps {
  onLoadMeditationMix: (preset: PresetMix) => void;
}

type BreathPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

interface PhaseStep {
  phase: BreathPhase;
  label: string;
  duration: number;
}

function getSteps(pattern: BreathingPattern): PhaseStep[] {
  const steps: PhaseStep[] = [{ phase: 'inhale', label: 'Breathe in', duration: pattern.inhale }];
  if (pattern.holdIn > 0) steps.push({ phase: 'holdIn', label: 'Hold gently', duration: pattern.holdIn });
  steps.push({ phase: 'exhale', label: 'Breathe out', duration: pattern.exhale });
  if (pattern.holdOut > 0) steps.push({ phase: 'holdOut', label: 'Rest empty', duration: pattern.holdOut });
  return steps;
}

export const MeditateView: React.FC<MeditateViewProps> = ({ onLoadMeditationMix }) => {
  const [selectedId, setSelectedId] = useState(BREATHING_PATTERNS[0].id);
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsedInStep, setElapsedInStep] = useState(0);
  const [cycles, setCycles] = useState(0);

  const pattern = BREATHING_PATTERNS.find((p) => p.id === selectedId) || BREATHING_PATTERNS[0];
  const steps = getSteps(pattern);
  const currentStep = steps[stepIdx % steps.length];

  useEffect(() => {
    setStepIdx(0);
    setElapsedInStep(0);
    setCycles(0);
    setRunning(false);
  }, [selectedId]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setElapsedInStep((prev) => {
        const next = prev + 0.1;
        if (next >= currentStep.duration) {
          setStepIdx((idx) => {
            const nextIdx = (idx + 1) % steps.length;
            if (nextIdx === 0) setCycles((c) => c + 1);
            return nextIdx;
          });
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [running, currentStep.duration, steps.length]);

  const progress = Math.min(1, elapsedInStep / currentStep.duration);
  let scale = 0.62;
  if (!running) {
    scale = 0.68;
  } else if (currentStep.phase === 'inhale') {
    scale = 0.6 + progress * 0.4;
  } else if (currentStep.phase === 'holdIn') {
    scale = 1.0;
  } else if (currentStep.phase === 'exhale') {
    scale = 1.0 - progress * 0.4;
  } else {
    scale = 0.6;
  }

  const remaining = Math.max(0.1, currentStep.duration - elapsedInStep);
  const zenPreset = CURATED_PRESETS.find((p) => p.id === 'zen-sanctuary') || CURATED_PRESETS[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-bold tracking-tight">Guided Breathing</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
          Pair a steady breath cadence with your soundscape to quiet evening tension
        </p>
      </div>

      {/* 3D Ceramic Pattern Selector Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {BREATHING_PATTERNS.map((p) => {
          const active = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`rounded-[24px] p-4 text-left min-h-[76px] ${
                active ? 'tactile-box-active' : 'tactile-box tactile-box-interactive'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="font-display text-sm font-bold">{p.name}</div>
                <span
                  className={`h-3 w-3 rounded-full shrink-0 ${
                    active ? 'tactile-knob-lit' : 'tactile-knob'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div
                className="text-xs mt-1.5 leading-snug"
                style={{ color: 'var(--md-on-surface-muted)' }}
              >
                {p.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Sculpted 3D Breathing Pacer Console */}
      <div className="tactile-box rounded-[32px] p-6 sm:p-8 flex flex-col items-center text-center">
        <div className="tactile-well relative flex h-60 w-60 items-center justify-center rounded-full">
          {/* Expanding Luminous Breathing Aura */}
          <div
            className="absolute inset-4 rounded-full transition-transform duration-150 ease-linear"
            style={{
              transform: `scale(${scale})`,
              background:
                'radial-gradient(circle, var(--t3d-glow-core) 0%, var(--t3d-glow-mid) 65%, transparent 100%)',
              boxShadow: running ? '0 0 28px 4px var(--t3d-glow-outer)' : 'none',
              opacity: running ? 0.65 : 0.35,
            }}
            aria-hidden="true"
          />
          {/* Raised 3D Central Dial */}
          <div className="tactile-knob relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full">
            <span className="font-display text-sm font-bold">
              {running ? currentStep.label : 'Ready'}
            </span>
            <span
              className="font-mono-tabular text-2xl font-semibold mt-0.5"
              style={{ color: 'var(--md-primary)' }}
            >
              {running ? `${Math.ceil(remaining)}s` : `${pattern.inhale}s`}
            </span>
          </div>
        </div>

        <div
          className="mt-5 text-xs flex items-center gap-2"
          style={{ color: 'var(--md-on-surface-muted)' }}
        >
          <span>{pattern.name}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{cycles} cycles completed</span>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="tactile-btn-primary min-h-[48px] px-7 rounded-full inline-flex items-center gap-2 font-display text-sm font-bold"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            <span>{running ? 'Pause Session' : 'Start Breathing'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setStepIdx(0);
              setElapsedInStep(0);
              setCycles(0);
            }}
            aria-label="Reset breathing session"
            className="tactile-key flex h-12 w-12 items-center justify-center rounded-full"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Companion Soundscape Suggestion */}
      <div className="tactile-box rounded-[26px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="tactile-knob-lit flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display text-sm font-bold">
              Pair with Dawn Moss Sanctuary
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--md-on-surface-muted)' }}>
              Singing bowl harmonics, gentle stream, and 6 Hz Theta wave for deeper stillness.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onLoadMeditationMix(zenPreset)}
          className="tactile-key min-h-[44px] px-5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0"
        >
          Play Sanctuary Mix
        </button>
      </div>
    </div>
  );
};
