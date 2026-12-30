import { SoundId } from '../data/sounds';

interface ActiveSoundHandle {
  gain: GainNode;
  cleanup: () => void;
}

/**
 * Offline Procedural Web Audio Engine
 * Synthesizes 18 seamless, zero-loop-click sleep & meditation soundscapes
 * entirely client-side with gentle crossfading and soft-clipping protection.
 */
class SleepSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fadeGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeNodes: Map<SoundId, ActiveSoundHandle> = new Map();
  private whiteBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;
  private masterVolume = 0.8;
  private isPaused = false;
  private fadeMultiplier = 1;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isPaused ? 0 : this.masterVolume;

      this.fadeGain = this.ctx.createGain();
      this.fadeGain.gain.value = this.fadeMultiplier;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.88;

      this.masterGain.connect(this.fadeGain);
      this.fadeGain.connect(compressor);
      compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.buildNoiseBuffers(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private buildNoiseBuffers(ctx: AudioContext) {
    const length = ctx.sampleRate * 6; // 6 seconds stereo seamless buffer

    // White Noise (Stereo)
    const white = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = white.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    this.whiteBuffer = white;

    // Pink Noise (Paul Kellet 1/f filter, Stereo)
    const pink = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = pink.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
      this.crossfadeEdges(data, Math.floor(ctx.sampleRate * 0.15));
    }
    this.pinkBuffer = pink;

    // Brown Noise (1/f^2 Brownian integration, Stereo)
    const brown = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = brown.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const w = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * w) / 1.02;
        data[i] = lastOut * 3.1;
      }
      this.crossfadeEdges(data, Math.floor(ctx.sampleRate * 0.2));
    }
    this.brownBuffer = brown;
  }

  private crossfadeEdges(data: Float32Array, fadeLen: number) {
    const n = data.length;
    for (let i = 0; i < fadeLen; i++) {
      const t = i / fadeLen;
      data[i] = data[i] * t + data[n - fadeLen + i] * (1 - t);
    }
  }

  private createLoopSource(ctx: AudioContext, buffer: AudioBuffer, rate = 1): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = rate;
    src.start(0, Math.random() * 2);
    return src;
  }

  public startSound(id: SoundId, volume: number) {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const existing = this.activeNodes.get(id);
    if (existing) {
      existing.gain.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.06);
      return;
    }

    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    outGain.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.18);
    outGain.connect(this.masterGain);

    const stopList: Array<() => void> = [];
    const intervals: number[] = [];

    const addStop = (fn: () => void) => stopList.push(fn);

    switch (id) {
      case 'white': {
        const src = this.createLoopSource(ctx, this.whiteBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 6200;
        const trim = ctx.createGain();
        trim.gain.value = 0.24;
        src.connect(lpf).connect(trim).connect(outGain);
        addStop(() => { src.stop(); src.disconnect(); });
        break;
      }

      case 'pink': {
        const src = this.createLoopSource(ctx, this.pinkBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 4800;
        const trim = ctx.createGain();
        trim.gain.value = 0.55;
        src.connect(lpf).connect(trim).connect(outGain);
        addStop(() => { src.stop(); src.disconnect(); });
        break;
      }

      case 'brown': {
        const src = this.createLoopSource(ctx, this.brownBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 540;
        const trim = ctx.createGain();
        trim.gain.value = 0.85;
        src.connect(lpf).connect(trim).connect(outGain);
        addStop(() => { src.stop(); src.disconnect(); });
        break;
      }

      case 'green': {
        const src = this.createLoopSource(ctx, this.pinkBuffer!);
        const bpf = ctx.createBiquadFilter();
        bpf.type = 'bandpass';
        bpf.frequency.value = 500;
        bpf.Q.value = 0.72;
        const trim = ctx.createGain();
        trim.gain.value = 0.75;
        src.connect(bpf).connect(trim).connect(outGain);
        addStop(() => { src.stop(); src.disconnect(); });
        break;
      }

      case 'gentle_rain': {
        const bed = this.createLoopSource(ctx, this.pinkBuffer!);
        const hpf = ctx.createBiquadFilter();
        hpf.type = 'highpass';
        hpf.frequency.value = 380;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 4200;
        const bedGain = ctx.createGain();
        bedGain.gain.value = 0.42;
        bed.connect(hpf).connect(lpf).connect(bedGain).connect(outGain);

        // Soft sparkle droplet layer
        const dropTimer = window.setInterval(() => {
          if (this.isPaused || ctx.state !== 'running') return;
          if (Math.random() > 0.65) return;
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          const pan = ctx.createStereoPanner();
          const startFreq = 1200 + Math.random() * 1900;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(startFreq, now);
          osc.frequency.exponentialRampToValueAtTime(startFreq * 0.55, now + 0.045);
          pan.pan.value = Math.random() * 1.6 - 0.8;
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.025 + Math.random() * 0.025, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
          osc.connect(g).connect(pan).connect(outGain);
          osc.start(now);
          osc.stop(now + 0.06);
        }, 180);
        intervals.push(dropTimer);
        addStop(() => { bed.stop(); bed.disconnect(); });
        break;
      }

      case 'heavy_downpour': {
        const rain = this.createLoopSource(ctx, this.pinkBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 3200;
        const rumble = this.createLoopSource(ctx, this.brownBuffer!);
        const rumbleLpf = ctx.createBiquadFilter();
        rumbleLpf.type = 'lowpass';
        rumbleLpf.frequency.value = 240;

        const swellGain = ctx.createGain();
        swellGain.gain.value = 0.55;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.07;
        lfoGain.gain.value = 0.1;
        lfo.connect(lfoGain).connect(swellGain.gain);
        lfo.start();

        const rumbleGain = ctx.createGain();
        rumbleGain.gain.value = 0.42;

        rain.connect(lpf).connect(swellGain).connect(outGain);
        rumble.connect(rumbleLpf).connect(rumbleGain).connect(outGain);
        addStop(() => { rain.stop(); rumble.stop(); lfo.stop(); });
        break;
      }

      case 'distant_thunder': {
        // Subtle storm air bed + periodic organic low-pass rolling thunder
        const air = this.createLoopSource(ctx, this.brownBuffer!);
        const airLpf = ctx.createBiquadFilter();
        airLpf.type = 'lowpass';
        airLpf.frequency.value = 140;
        const airGain = ctx.createGain();
        airGain.gain.value = 0.22;
        air.connect(airLpf).connect(airGain).connect(outGain);

        const triggerThunder = () => {
          if (this.isPaused || ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const burst = this.createLoopSource(ctx, this.brownBuffer!, 0.72);
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(190 + Math.random() * 110, now);
          filter.frequency.exponentialRampToValueAtTime(55, now + 4.8);

          const env = ctx.createGain();
          const peak = 0.75 + Math.random() * 0.4;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(peak, now + 0.35 + Math.random() * 0.4);
          env.gain.linearRampToValueAtTime(peak * 0.55, now + 1.4);
          env.gain.linearRampToValueAtTime(peak * 0.72, now + 2.1);
          env.gain.exponentialRampToValueAtTime(0.0001, now + 5.6);

          const pan = ctx.createStereoPanner();
          pan.pan.value = Math.random() * 1.2 - 0.6;

          burst.connect(filter).connect(env).connect(pan).connect(outGain);
          burst.stop(now + 5.8);
        };

        // Trigger one soft distant roll shortly after enabling so user hears it right away
        const firstTimeout = window.setTimeout(triggerThunder, 650);
        const thunderTimer = window.setInterval(() => {
          if (Math.random() < 0.55) triggerThunder();
        }, 5500);
        intervals.push(thunderTimer);
        addStop(() => {
          window.clearTimeout(firstTimeout);
          air.stop();
          air.disconnect();
        });
        break;
      }

      case 'rain_tent': {
        const src = this.createLoopSource(ctx, this.pinkBuffer!);
        const bpf = ctx.createBiquadFilter();
        bpf.type = 'bandpass';
        bpf.frequency.value = 920;
        bpf.Q.value = 0.58;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 2100;
        const g = ctx.createGain();
        g.gain.value = 0.62;
        src.connect(bpf).connect(lpf).connect(g).connect(outGain);
        addStop(() => { src.stop(); src.disconnect(); });
        break;
      }

      case 'ocean_waves': {
        const surf = this.createLoopSource(ctx, this.pinkBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 520;

        const waveGain = ctx.createGain();
        waveGain.gain.value = 0.36;

        // Slow 10.5s tidal swell
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.095;

        const gainDepth = ctx.createGain();
        gainDepth.gain.value = 0.28;
        lfo.connect(gainDepth).connect(waveGain.gain);

        const filterDepth = ctx.createGain();
        filterDepth.gain.value = 420;
        lfo.connect(filterDepth).connect(lpf.frequency);

        // Deep undertow bed
        const deep = this.createLoopSource(ctx, this.brownBuffer!);
        const deepLpf = ctx.createBiquadFilter();
        deepLpf.type = 'lowpass';
        deepLpf.frequency.value = 180;
        const deepGain = ctx.createGain();
        deepGain.gain.value = 0.32;

        lfo.start();
        surf.connect(lpf).connect(waveGain).connect(outGain);
        deep.connect(deepLpf).connect(deepGain).connect(outGain);
        addStop(() => { surf.stop(); deep.stop(); lfo.stop(); });
        break;
      }

      case 'campfire': {
        const hearth = this.createLoopSource(ctx, this.brownBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 220;
        const hearthGain = ctx.createGain();
        hearthGain.gain.value = 0.55;
        hearth.connect(lpf).connect(hearthGain).connect(outGain);

        const crackleTimer = window.setInterval(() => {
          if (this.isPaused || ctx.state !== 'running') return;
          if (Math.random() > 0.45) return;
          const now = ctx.currentTime;
          const pop = this.createLoopSource(ctx, this.whiteBuffer!);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1800 + Math.random() * 3400;
          bp.Q.value = 4.5;
          const env = ctx.createGain();
          const dur = 0.012 + Math.random() * 0.025;
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.18 + Math.random() * 0.28, now + 0.003);
          env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
          const pan = ctx.createStereoPanner();
          pan.pan.value = Math.random() * 1.1 - 0.55;
          pop.connect(bp).connect(env).connect(pan).connect(outGain);
          pop.stop(now + dur + 0.01);
        }, 140);
        intervals.push(crackleTimer);
        addStop(() => { hearth.stop(); hearth.disconnect(); });
        break;
      }

      case 'forest_wind': {
        const wind = this.createLoopSource(ctx, this.pinkBuffer!);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 460;
        bp.Q.value = 2.4;

        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.065;
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 230;
        lfo.connect(lfoDepth).connect(bp.frequency);

        const g = ctx.createGain();
        g.gain.value = 0.65;
        lfo.start();
        wind.connect(bp).connect(g).connect(outGain);
        addStop(() => { wind.stop(); lfo.stop(); });
        break;
      }

      case 'night_crickets': {
        // Gentle nocturnal meadow bed + rhythmic soft cricket chirps
        const bed = this.createLoopSource(ctx, this.pinkBuffer!);
        const bedLpf = ctx.createBiquadFilter();
        bedLpf.type = 'lowpass';
        bedLpf.frequency.value = 400;
        const bedG = ctx.createGain();
        bedG.gain.value = 0.14;
        bed.connect(bedLpf).connect(bedG).connect(outGain);

        const chirpTimer = window.setInterval(() => {
          if (this.isPaused || ctx.state !== 'running') return;
          if (Math.random() > 0.72) return;
          const now = ctx.currentTime;
          const baseFreq = 4050 + Math.random() * 320;
          const pulses = 3 + Math.floor(Math.random() * 2);
          const pan = ctx.createStereoPanner();
          pan.pan.value = Math.random() * 1.4 - 0.7;
          pan.connect(outGain);

          for (let p = 0; p < pulses; p++) {
            const t = now + p * 0.055;
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = baseFreq;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.032, t + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
            osc.connect(g).connect(pan);
            osc.start(t);
            osc.stop(t + 0.048);
          }
        }, 720);
        intervals.push(chirpTimer);
        addStop(() => { bed.stop(); });
        break;
      }

      case 'babbling_brook': {
        const s1 = this.createLoopSource(ctx, this.pinkBuffer!);
        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 780;
        bp1.Q.value = 1.6;
        const lfo1 = ctx.createOscillator();
        lfo1.frequency.value = 0.45;
        const d1 = ctx.createGain();
        d1.gain.value = 260;
        lfo1.connect(d1).connect(bp1.frequency);

        const s2 = this.createLoopSource(ctx, this.pinkBuffer!, 1.15);
        const bp2 = ctx.createBiquadFilter();
        bp2.type = 'bandpass';
        bp2.frequency.value = 1480;
        bp2.Q.value = 2.1;
        const lfo2 = ctx.createOscillator();
        lfo2.frequency.value = 0.72;
        const d2 = ctx.createGain();
        d2.gain.value = 340;
        lfo2.connect(d2).connect(bp2.frequency);

        const g = ctx.createGain();
        g.gain.value = 0.48;
        lfo1.start();
        lfo2.start();
        s1.connect(bp1).connect(g);
        s2.connect(bp2).connect(g);
        g.connect(outGain);
        addStop(() => { s1.stop(); s2.stop(); lfo1.stop(); lfo2.stop(); });
        break;
      }

      case 'box_fan': {
        const air = this.createLoopSource(ctx, this.brownBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 460;
        const airGain = ctx.createGain();
        airGain.gain.value = 0.65;

        const hum = ctx.createOscillator();
        hum.type = 'sine';
        hum.frequency.value = 118;
        const humGain = ctx.createGain();
        humGain.gain.value = 0.035;

        const oscPan = ctx.createStereoPanner();
        const panLfo = ctx.createOscillator();
        panLfo.frequency.value = 0.08;
        const panDepth = ctx.createGain();
        panDepth.gain.value = 0.25;
        panLfo.connect(panDepth).connect(oscPan.pan);

        hum.start();
        panLfo.start();
        air.connect(lpf).connect(airGain).connect(oscPan).connect(outGain);
        hum.connect(humGain).connect(oscPan);
        addStop(() => { air.stop(); hum.stop(); panLfo.stop(); });
        break;
      }

      case 'airplane_cabin': {
        const cabin = this.createLoopSource(ctx, this.brownBuffer!);
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 260;
        const g = ctx.createGain();
        g.gain.value = 0.78;

        const turbine = ctx.createOscillator();
        turbine.type = 'triangle';
        turbine.frequency.value = 112;
        const tLpf = ctx.createBiquadFilter();
        tLpf.type = 'lowpass';
        tLpf.frequency.value = 180;
        const tGain = ctx.createGain();
        tGain.gain.value = 0.045;

        turbine.start();
        cabin.connect(lpf).connect(g).connect(outGain);
        turbine.connect(tLpf).connect(tGain).connect(outGain);
        addStop(() => { cabin.stop(); turbine.stop(); });
        break;
      }

      case 'tibetan_bowl': {
        const strikeBowl = () => {
          if (this.isPaused || ctx.state !== 'running') return;
          const now = ctx.currentTime;
          const partials = [
            { freq: 174, amp: 0.16, decay: 9.5 },
            { freq: 175.4, amp: 0.08, decay: 9.0 }, // gentle acoustic shimmer
            { freq: 478, amp: 0.07, decay: 6.5 },
            { freq: 912, amp: 0.025, decay: 3.8 },
          ];
          partials.forEach((p) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = p.freq;
            const env = ctx.createGain();
            env.gain.setValueAtTime(0.0001, now);
            env.gain.linearRampToValueAtTime(p.amp, now + 0.08);
            env.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
            osc.connect(env).connect(outGain);
            osc.start(now);
            osc.stop(now + p.decay + 0.1);
          });
        };

        const initStrike = window.setTimeout(strikeBowl, 120);
        const bowlTimer = window.setInterval(strikeBowl, 10500);
        intervals.push(bowlTimer);
        addStop(() => window.clearTimeout(initStrike));
        break;
      }

      case 'delta_waves': {
        // Stereo 2.5 Hz binaural Delta wave (108 Hz L / 110.5 Hz R)
        const leftOsc = ctx.createOscillator();
        const rightOsc = ctx.createOscillator();
        leftOsc.type = 'sine';
        rightOsc.type = 'sine';
        leftOsc.frequency.value = 108;
        rightOsc.frequency.value = 110.5;

        const panL = ctx.createStereoPanner();
        const panR = ctx.createStereoPanner();
        panL.pan.value = -1;
        panR.pan.value = 1;

        const g = ctx.createGain();
        g.gain.value = 0.14;

        leftOsc.connect(panL).connect(g);
        rightOsc.connect(panR).connect(g);
        g.connect(outGain);
        leftOsc.start();
        rightOsc.start();
        addStop(() => { leftOsc.stop(); rightOsc.stop(); });
        break;
      }

      case 'theta_meditation': {
        // 6 Hz Theta binaural wave (144 Hz L / 150 Hz R) + soft harmonic fifth (216 Hz)
        const leftOsc = ctx.createOscillator();
        const rightOsc = ctx.createOscillator();
        const padOsc = ctx.createOscillator();
        leftOsc.type = 'sine';
        rightOsc.type = 'sine';
        padOsc.type = 'triangle';
        leftOsc.frequency.value = 144;
        rightOsc.frequency.value = 150;
        padOsc.frequency.value = 216;

        const panL = ctx.createStereoPanner();
        const panR = ctx.createStereoPanner();
        panL.pan.value = -0.9;
        panR.pan.value = 0.9;

        const padLpf = ctx.createBiquadFilter();
        padLpf.type = 'lowpass';
        padLpf.frequency.value = 340;
        const padGain = ctx.createGain();
        padGain.gain.value = 0.045;

        const binGain = ctx.createGain();
        binGain.gain.value = 0.11;

        leftOsc.connect(panL).connect(binGain).connect(outGain);
        rightOsc.connect(panR).connect(binGain);
        padOsc.connect(padLpf).connect(padGain).connect(outGain);

        leftOsc.start();
        rightOsc.start();
        padOsc.start();
        addStop(() => { leftOsc.stop(); rightOsc.stop(); padOsc.stop(); });
        break;
      }
    }

    this.activeNodes.set(id, {
      gain: outGain,
      cleanup: () => {
        intervals.forEach((iv) => window.clearInterval(iv));
        const now = ctx.currentTime;
        outGain.gain.cancelScheduledValues(now);
        outGain.gain.setTargetAtTime(0.0001, now, 0.08);
        window.setTimeout(() => {
          stopList.forEach((fn) => {
            try { fn(); } catch { /* ignore already stopped */ }
          });
          try { outGain.disconnect(); } catch { /* ignore */ }
        }, 320);
      },
    });
  }

  public stopSound(id: SoundId) {
    const handle = this.activeNodes.get(id);
    if (!handle) return;
    this.activeNodes.delete(id);
    handle.cleanup();
  }

  public setSoundVolume(id: SoundId, volume: number) {
    const handle = this.activeNodes.get(id);
    if (!handle || !this.ctx) return;
    handle.gain.gain.setTargetAtTime(Math.max(0.0001, volume), this.ctx.currentTime, 0.05);
  }

  public setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx && !this.isPaused) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.06);
    }
  }

  public setFadeMultiplier(mult: number) {
    this.fadeMultiplier = Math.max(0, Math.min(1, mult));
    if (this.fadeGain && this.ctx) {
      this.fadeGain.gain.setTargetAtTime(this.fadeMultiplier, this.ctx.currentTime, 0.12);
    }
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
    if (!this.ctx || !this.masterGain) return;
    if (!paused && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.masterGain.gain.setTargetAtTime(paused ? 0.0001 : this.masterVolume, this.ctx.currentTime, 0.12);
  }

  public stopAll() {
    Array.from(this.activeNodes.keys()).forEach((id) => this.stopSound(id));
  }

  public getFrequencyBars(count = 24): number[] {
    if (!this.analyser || this.isPaused || this.activeNodes.size === 0) {
      return new Array(count).fill(0.06);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const bars: number[] = [];
    const step = Math.max(1, Math.floor(data.length / count));
    for (let i = 0; i < count; i++) {
      const val = data[Math.min(data.length - 1, i * step)] / 255;
      bars.push(Math.max(0.08, Math.min(1, val * 1.15)));
    }
    return bars;
  }
}

export const soundEngine = new SleepSoundEngine();
