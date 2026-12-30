import React from 'react';
import {
  AudioLines,
  Bell,
  Bug,
  CloudLightning,
  CloudRain,
  Droplets,
  Fan,
  Flame,
  Moon,
  Plane,
  Radio,
  Sparkles,
  Tent,
  Volume2,
  Waves,
  Wind,
} from 'lucide-react';
import { SoundDefinition } from '../data/sounds';

interface SoundIconProps {
  name: SoundDefinition['icon'];
  className?: string;
}

export const SoundIcon: React.FC<SoundIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'audio-lines':
      return <AudioLines className={className} strokeWidth={1.8} />;
    case 'radio':
      return <Radio className={className} strokeWidth={1.8} />;
    case 'volume':
      return <Volume2 className={className} strokeWidth={1.8} />;
    case 'waves':
      return <Waves className={className} strokeWidth={1.8} />;
    case 'cloud-rain':
      return <CloudRain className={className} strokeWidth={1.8} />;
    case 'droplets':
      return <Droplets className={className} strokeWidth={1.8} />;
    case 'cloud-lightning':
      return <CloudLightning className={className} strokeWidth={1.8} />;
    case 'tent':
      return <Tent className={className} strokeWidth={1.8} />;
    case 'flame':
      return <Flame className={className} strokeWidth={1.8} />;
    case 'wind':
      return <Wind className={className} strokeWidth={1.8} />;
    case 'bug':
      return <Bug className={className} strokeWidth={1.8} />;
    case 'fan':
      return <Fan className={className} strokeWidth={1.8} />;
    case 'plane':
      return <Plane className={className} strokeWidth={1.8} />;
    case 'bell':
      return <Bell className={className} strokeWidth={1.8} />;
    case 'moon':
      return <Moon className={className} strokeWidth={1.8} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.8} />;
  }
};
