export type SoundCategory = 'all' | 'noise' | 'rain' | 'nature' | 'meditation';

export type SoundId =
  | 'white'
  | 'pink'
  | 'brown'
  | 'green'
  | 'gentle_rain'
  | 'heavy_downpour'
  | 'distant_thunder'
  | 'rain_tent'
  | 'ocean_waves'
  | 'campfire'
  | 'forest_wind'
  | 'night_crickets'
  | 'babbling_brook'
  | 'box_fan'
  | 'airplane_cabin'
  | 'tibetan_bowl'
  | 'delta_waves'
  | 'theta_meditation';

export interface SoundDefinition {
  id: SoundId;
  name: string;
  category: Exclude<SoundCategory, 'all'>;
  subtitle: string;
  character: string;
  defaultVolume: number;
  icon:
    | 'radio'
    | 'waves'
    | 'cloud-rain'
    | 'cloud-lightning'
    | 'tent'
    | 'flame'
    | 'wind'
    | 'bug'
    | 'droplets'
    | 'fan'
    | 'plane'
    | 'bell'
    | 'moon'
    | 'sparkles'
    | 'audio-lines'
    | 'volume';
  headphonesRecommended?: boolean;
}

export interface PresetMix {
  id: string;
  name: string;
  subtitle: string;
  category: 'Sleep' | 'Deep Focus' | 'Meditation' | 'Custom';
  image?: string;
  imageAlt?: string;
  sounds: Partial<Record<SoundId, number>>;
  suggestedMinutes: number;
  isCustom?: boolean;
}

export interface BreathingPattern {
  id: string;
  name: string;
  subtitle: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
}

export const SOUND_CATEGORIES: { id: SoundCategory; label: string }[] = [
  { id: 'all', label: 'All Sounds' },
  { id: 'noise', label: 'Colored Noise' },
  { id: 'rain', label: 'Rain & Storm' },
  { id: 'nature', label: 'Nature' },
  { id: 'meditation', label: 'Comfort & Zen' },
];

export const SOUNDS: SoundDefinition[] = [
  // Colored Noise
  {
    id: 'white',
    name: 'White Noise',
    category: 'noise',
    subtitle: 'Full-spectrum acoustic masking',
    character: 'Silky steady hiss',
    defaultVolume: 0.45,
    icon: 'audio-lines',
  },
  {
    id: 'pink',
    name: 'Pink Noise',
    category: 'noise',
    subtitle: 'Balanced 1/f frequency drop-off',
    character: 'Deep sleep steady',
    defaultVolume: 0.55,
    icon: 'radio',
  },
  {
    id: 'brown',
    name: 'Brown Noise',
    category: 'noise',
    subtitle: 'Warm low-frequency bass rumble',
    character: 'Quiets racing thoughts',
    defaultVolume: 0.6,
    icon: 'volume',
  },
  {
    id: 'green',
    name: 'Green Noise',
    category: 'noise',
    subtitle: '500 Hz mid-spectrum natural bed',
    character: 'Soft outdoor calm',
    defaultVolume: 0.55,
    icon: 'waves',
  },

  // Rain & Storm
  {
    id: 'gentle_rain',
    name: 'Gentle Rain',
    category: 'rain',
    subtitle: 'Steady evening drizzle and droplets',
    character: 'Soft rhythmic patter',
    defaultVolume: 0.65,
    icon: 'cloud-rain',
  },
  {
    id: 'heavy_downpour',
    name: 'Window Downpour',
    category: 'rain',
    subtitle: 'Dense stereo storm on glass',
    character: 'Cozy indoor shelter',
    defaultVolume: 0.55,
    icon: 'droplets',
  },
  {
    id: 'distant_thunder',
    name: 'Distant Thunder',
    category: 'rain',
    subtitle: 'Low rolling rumbles across the valley',
    character: 'Sub-bass swells',
    defaultVolume: 0.7,
    icon: 'cloud-lightning',
  },
  {
    id: 'rain_tent',
    name: 'Rain on Tent',
    category: 'rain',
    subtitle: 'Warm muffled raindrops on canvas',
    character: 'Close acoustic canopy',
    defaultVolume: 0.6,
    icon: 'tent',
  },

  // Nature & Ambience
  {
    id: 'ocean_waves',
    name: 'Ocean Waves',
    category: 'nature',
    subtitle: 'Slow rhythmic surf on dark sand',
    character: '10-second breathing tide',
    defaultVolume: 0.65,
    icon: 'waves',
  },
  {
    id: 'campfire',
    name: 'Hearth Fire',
    category: 'nature',
    subtitle: 'Warm glowing embers and crisp crackles',
    character: 'Toasty cabin stillness',
    defaultVolume: 0.6,
    icon: 'flame',
  },
  {
    id: 'forest_wind',
    name: 'Pine Wind',
    category: 'nature',
    subtitle: 'Gentle night breeze through tall evergreens',
    character: 'Sweeping air currents',
    defaultVolume: 0.5,
    icon: 'wind',
  },
  {
    id: 'night_crickets',
    name: 'Night Crickets',
    category: 'nature',
    subtitle: 'Soft summer twilight meadow chorus',
    character: '4.2 kHz gentle chirps',
    defaultVolume: 0.35,
    icon: 'bug',
  },
  {
    id: 'babbling_brook',
    name: 'Forest Stream',
    category: 'nature',
    subtitle: 'Cascading shallow creek over smooth stones',
    character: 'Fluid motion',
    defaultVolume: 0.5,
    icon: 'droplets',
  },

  // Comfort & Meditation
  {
    id: 'box_fan',
    name: 'Bedroom Fan',
    category: 'meditation',
    subtitle: 'Classic oscillating fan airflow and hum',
    character: 'Steady 60 Hz purr',
    defaultVolume: 0.55,
    icon: 'fan',
  },
  {
    id: 'airplane_cabin',
    name: 'Night Flight',
    category: 'meditation',
    subtitle: 'Pressurized quiet jet cabin drone',
    character: 'Deep lulling hum',
    defaultVolume: 0.55,
    icon: 'plane',
  },
  {
    id: 'tibetan_bowl',
    name: 'Singing Bowl',
    category: 'meditation',
    subtitle: 'Resonant bronze harmonics struck gently',
    character: '174 Hz overtone shimmer',
    defaultVolume: 0.5,
    icon: 'bell',
  },
  {
    id: 'delta_waves',
    name: 'Delta Sleep',
    category: 'meditation',
    subtitle: '2.5 Hz stereo binaural entrainment',
    character: '108 / 110.5 Hz stereo',
    defaultVolume: 0.45,
    icon: 'moon',
    headphonesRecommended: true,
  },
  {
    id: 'theta_meditation',
    name: 'Theta Drone',
    category: 'meditation',
    subtitle: '6 Hz binaural wave with warm harmonic pad',
    character: 'Deep meditation state',
    defaultVolume: 0.45,
    icon: 'sparkles',
    headphonesRecommended: true,
  },
];

export const CURATED_PRESETS: PresetMix[] = [
  {
    id: 'midnight-storm',
    name: 'Midnight Window Rain',
    subtitle: 'Steady rain on glass with distant valley thunder and soft pink bed',
    category: 'Sleep',
    image: '/src/assets/images/preset_midnight_rain_1798554396773.jpg',
    imageAlt: 'Rain droplets streaming down a dark glass window overlooking twilight pines',
    sounds: {
      heavy_downpour: 0.62,
      distant_thunder: 0.58,
      pink: 0.22,
    },
    suggestedMinutes: 45,
  },
  {
    id: 'ocean-dusk',
    name: 'Twilight Shore',
    subtitle: 'Slow breathing ocean surf paired with cool coastal pine breeze',
    category: 'Sleep',
    image: '/src/assets/images/preset_ocean_dusk_1798554397584.jpg',
    imageAlt: 'Long exposure view of gentle ocean waves washing across dark coastal sand at twilight',
    sounds: {
      ocean_waves: 0.72,
      forest_wind: 0.3,
      green: 0.2,
    },
    suggestedMinutes: 60,
  },
  {
    id: 'cabin-hearth',
    name: 'Stone Cabin Hearth',
    subtitle: 'Crackling basalt fireplace while soft rainfall taps outside',
    category: 'Sleep',
    image: '/src/assets/images/preset_cabin_hearth_1798554399305.jpg',
    imageAlt: 'Warm amber embers glowing inside a dark stone fireplace at night',
    sounds: {
      campfire: 0.68,
      gentle_rain: 0.42,
      brown: 0.25,
    },
    suggestedMinutes: 45,
  },
  {
    id: 'zen-sanctuary',
    name: 'Dawn Moss Sanctuary',
    subtitle: 'Resonant Tibetan singing bowl, flowing brook, and 6 Hz Theta pad',
    category: 'Meditation',
    image: '/src/assets/images/preset_zen_temple_1798554400327.jpg',
    imageAlt: 'Quiet cedar veranda overlooking a misty Japanese moss garden at dawn',
    sounds: {
      tibetan_bowl: 0.52,
      babbling_brook: 0.46,
      theta_meditation: 0.38,
    },
    suggestedMinutes: 20,
  },
  {
    id: 'deep-delta',
    name: 'Deep Delta Drift',
    subtitle: '2.5 Hz stereo Delta waves cushioned in warm brown noise',
    category: 'Sleep',
    sounds: {
      delta_waves: 0.48,
      brown: 0.54,
    },
    suggestedMinutes: 60,
  },
  {
    id: 'summer-tent',
    name: 'Canvas Tent & Crickets',
    subtitle: 'Rain pattering softly on tent canvas with distant night meadow',
    category: 'Sleep',
    sounds: {
      rain_tent: 0.65,
      night_crickets: 0.32,
      forest_wind: 0.25,
    },
    suggestedMinutes: 45,
  },
  {
    id: 'red-eye-cabin',
    name: 'Overnight Jet Cabin',
    subtitle: 'Steady pressurized cabin hum with soft bedroom fan masking',
    category: 'Deep Focus',
    sounds: {
      airplane_cabin: 0.65,
      box_fan: 0.35,
      pink: 0.25,
    },
    suggestedMinutes: 90,
  },
  {
    id: 'pure-blanket',
    name: 'Pink & Fan Blanket',
    subtitle: 'Classic hotel-room acoustic shield for light sleepers',
    category: 'Sleep',
    sounds: {
      pink: 0.55,
      box_fan: 0.55,
    },
    suggestedMinutes: 60,
  },
];

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: '4-7-8',
    name: '4-7-8 Sleep Breath',
    subtitle: 'Activates parasympathetic rest response before bedtime',
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
  },
  {
    id: 'box',
    name: 'Box Breathing',
    subtitle: 'Equal four-count rhythm to calm racing evening thoughts',
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
  },
  {
    id: 'coherent',
    name: 'Coherent 5.5s',
    subtitle: 'Steady heart-rate variability rhythm for quiet meditation',
    inhale: 5.5,
    holdIn: 0,
    exhale: 5.5,
    holdOut: 0,
  },
];

export const TIMER_PRESETS = [5, 15, 30, 45, 60, 90, 120];
