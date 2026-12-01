/** The look and content of the app. Anyone can pick any theme for their birthday star. */
export type ThemeName = 'vehicles' | 'cuddly' | 'space';

export interface Sticker {
  id: string;
  emoji: string;
  name: string;
}

export interface Theme {
  /** Shown in the setup wizard's theme picker. */
  label: string;
  blurb: string;
  // Tailwind class strings
  pageBg: string;
  titleGradient: string;
  heading: string;
  accentText: string;
  mutedText: string;
  cardBorder: string;
  softPanel: string;
  button: string;
  digitBorder: string;
  digitText: string;
  chipActive: string;
  progressFill: string;
  track: string;
  trackFill: string;
  /** Drawn on top of the journey track: a dashed road line, train rails or twinkling stars. */
  trackStyle: 'road' | 'rails' | 'stars';
  cakeTop: string;
  cakeBottom: string;
  // Emoji + colours
  /** Header, name chip and browser tab icon. */
  heroEmoji: string;
  /** Rides along the journey track toward the goal. */
  rideEmoji: string;
  /** Most emoji vehicles face left and get mirrored to drive right; set when it already faces right. */
  rideFacesRight?: boolean;
  goalEmoji: string;
  bonusEmoji: string;
  journeyName: string;
  ageBadge: string;
  decor: string[];
  balloonColors: string[];
  confettiColors: string[];
  stickers: Sticker[];
  memoryIcons: string[];
  levelTitles: string[];
  // Words
  wizardTitle: string;
  wizardIntro: string;
  giftTitle: string;
  gifts: string[];
  /** The racing game. */
  racer: {
    title: string;
    help: string;
    /** The player's vehicle, drawn top-down (see utils/sprites.ts). */
    sprite: 'race-car' | 'train' | 'rocket';
    treats: string[];
    bonus: string;
    obstacles: string[];
    ground: 'road' | 'rails' | 'space';
    groundColor: string;
    edgeColor: string;
    lineColor: string;
  };
  /** The hide-and-find game. */
  hide: {
    title: string;
    help: string;
    toys: Sticker[];
    coverEmoji: string;
  };
  /** The fire truck game. */
  fire: {
    title: string;
    /** Six buildings: little ones play with the first three. */
    buildings: string[];
  };
  /** Colouring book pictures, by id (see config/coloring.ts). */
  coloringPictures: string[];
}

/** Bonus sticker that can only be found in the daily box on the birthday itself. */
export const BIRTHDAY_STICKER: Sticker = { id: 'bday', emoji: '🎂', name: 'Birthday Cake' };

/** Racing cars, trains, bullet trains and fire trucks — in blues and greens. */
const vehicles: Theme = {
  label: '🏎️ Cars & Trains',
  blurb: 'Racing cars, bullet trains and fire trucks',
  pageBg: 'bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100',
  titleGradient: 'from-blue-600 via-cyan-500 to-emerald-500',
  heading: 'text-blue-700',
  accentText: 'text-blue-600',
  mutedText: 'text-slate-600',
  cardBorder: 'border-sky-200',
  softPanel: 'bg-sky-50 border-sky-200',
  button: 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600',
  digitBorder: 'border-blue-400',
  digitText: 'text-blue-600',
  chipActive: 'bg-blue-500 border-blue-300 text-white',
  progressFill: 'bg-gradient-to-r from-cyan-400 to-blue-500',
  track: 'bg-slate-400',
  trackFill: 'bg-slate-600',
  trackStyle: 'road',
  cakeTop: 'bg-sky-300',
  cakeBottom: 'bg-blue-400',
  heroEmoji: '🏎️',
  rideEmoji: '🏎️',
  goalEmoji: '🏁',
  bonusEmoji: '🚒',
  journeyName: 'Race',
  ageBadge: 'Birthday Champ 🏆',
  decor: ['☁️', '⭐', '🚄', '☁️', '🏁', '🌟'],
  balloonColors: ['#3B82F6', '#06B6D4', '#10B981', '#F97316', '#EF4444', '#6366F1', '#22C55E'],
  confettiColors: ['#3B82F6', '#06B6D4', '#10B981', '#FACC15', '#EF4444', '#F97316'],
  stickers: [
    { id: 'race-car', emoji: '🏎️', name: 'Racing Car' },
    { id: 'car', emoji: '🚗', name: 'Red Car' },
    { id: 'police', emoji: '🚓', name: 'Police Car' },
    { id: 'taxi', emoji: '🚕', name: 'Taxi' },
    { id: 'jeep', emoji: '🚙', name: 'Jeep' },
    { id: 'pickup', emoji: '🛻', name: 'Pickup Truck' },
    { id: 'bus', emoji: '🚌', name: 'School Bus' },
    { id: 'ambulance', emoji: '🚑', name: 'Ambulance' },
    { id: 'fire-truck', emoji: '🚒', name: 'Fire Truck' },
    { id: 'firefighter', emoji: '🧑‍🚒', name: 'Firefighter' },
    { id: 'siren', emoji: '🚨', name: 'Siren' },
    { id: 'extinguisher', emoji: '🧯', name: 'Fire Extinguisher' },
    { id: 'steam-train', emoji: '🚂', name: 'Steam Train' },
    { id: 'bullet-train', emoji: '🚄', name: 'Bullet Train' },
    { id: 'super-bullet', emoji: '🚅', name: 'Super Bullet Train' },
    { id: 'train', emoji: '🚆', name: 'Express Train' },
    { id: 'metro', emoji: '🚇', name: 'Metro' },
    { id: 'monorail', emoji: '🚝', name: 'Monorail' },
    { id: 'mountain-train', emoji: '🚞', name: 'Mountain Train' },
    { id: 'tram', emoji: '🚋', name: 'Tram' },
    { id: 'traffic-light', emoji: '🚦', name: 'Traffic Light' },
    { id: 'fuel', emoji: '⛽', name: 'Fuel Pump' },
    { id: 'flag', emoji: '🏁', name: 'Finish Flag' },
    { id: 'trophy', emoji: '🏆', name: 'Race Trophy' },
  ],
  memoryIcons: ['🏎️', '🚗', '🚒', '🚂', '🚄', '🚓', '🚑', '🚌', '🚕', '🧑‍🚒'],
  levelTitles: [
    'Little Driver', 'Road Explorer', 'Train Conductor', 'Fire Truck Helper', 'Speedy Racer',
    'Bullet Train Driver', 'Fire Chief', 'Race Car Champion', 'Grand Prix Star', 'Speed Legend',
  ],
  wizardTitle: '🧙 The Birthday Wizard',
  wizardIntro: 'Ask the wizard for a zooming adventure story about',
  giftTitle: '🎁 Mystery Garage',
  gifts: [
    'A bullet train that zooms you to the beach in 3 seconds flat! 🚄💨',
    'A racing car with turbo boosters and a cup holder for juice! 🏎️🔥',
    'A fire truck that sprays bubbles instead of water! 🚒✨',
    'A train set so big it goes all around the house — and through the fridge! 🚂🍦',
    'A police car whose siren plays your favourite songs! 🚓🎶',
    'A golden racing car that honks a birthday song! 🏎️🎵',
  ],
  racer: {
    title: '🏁 Star Racer',
    help: 'Tap the left or right side (or use the arrow keys) to switch lanes. Grab ⭐ and 🏆, dodge 🚧 and 🛢️!',
    sprite: 'race-car',
    treats: ['⭐'],
    bonus: '🏆',
    obstacles: ['🚧', '🛢️'],
    ground: 'road',
    groundColor: '#475569',
    edgeColor: '#22C55E',
    lineColor: 'rgba(255, 255, 255, 0.85)',
  },
  hide: {
    title: '🚦 Garage Shuffle',
    help: 'Watch which garage the vehicle hides in, follow it while they shuffle, then pick the right one!',
    toys: [
      { id: 'fire-truck', emoji: '🚒', name: 'fire truck' },
      { id: 'race-car', emoji: '🏎️', name: 'racing car' },
      { id: 'bullet-train', emoji: '🚄', name: 'bullet train' },
      { id: 'police', emoji: '🚓', name: 'police car' },
      { id: 'steam-train', emoji: '🚂', name: 'steam train' },
    ],
    coverEmoji: '🏁',
  },
  fire: {
    title: '🚒 Fire Rescue',
    buildings: ['🏠', '🏢', '🏫', '🏪', '🏥', '🏦'],
  },
  coloringPictures: ['race-car', 'fire-truck', 'train', 'cake'],
};

/** Pink and cuddly: teddies and soft toys, choo-choo trains and rainbows. */
const cuddly: Theme = {
  label: '🧸 Teddies & Rainbows',
  blurb: 'Soft toys, choo-choo trains and rainbows',
  pageBg: 'bg-gradient-to-b from-pink-200 via-fuchsia-100 to-purple-200',
  titleGradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
  heading: 'text-pink-600',
  accentText: 'text-fuchsia-600',
  mutedText: 'text-purple-700',
  cardBorder: 'border-pink-200',
  softPanel: 'bg-pink-50 border-pink-200',
  button: 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600',
  digitBorder: 'border-pink-400',
  digitText: 'text-pink-500',
  chipActive: 'bg-pink-500 border-pink-300 text-white',
  progressFill: 'bg-gradient-to-r from-pink-400 to-purple-500',
  track: 'bg-gradient-to-r from-pink-100 via-yellow-50 to-sky-100',
  trackFill: 'bg-gradient-to-r from-rose-300 via-yellow-200 to-violet-300',
  trackStyle: 'rails',
  cakeTop: 'bg-pink-300',
  cakeBottom: 'bg-fuchsia-400',
  heroEmoji: '🧸',
  rideEmoji: '🚂',
  goalEmoji: '🏰',
  bonusEmoji: '🧸',
  journeyName: 'Choo-choo ride',
  ageBadge: 'Birthday Star 🌟',
  decor: ['✨', '💖', '🌸', '🎀', '🧸', '🌈'],
  balloonColors: ['#EC4899', '#F472B6', '#A855F7', '#C084FC', '#FB7185', '#F9A8D4', '#FDE68A'],
  confettiColors: ['#EC4899', '#F472B6', '#A855F7', '#FDE68A', '#FB7185', '#C084FC'],
  stickers: [
    { id: 'teddy', emoji: '🧸', name: 'Teddy Bear' },
    { id: 'bunny', emoji: '🐰', name: 'Bunny' },
    { id: 'puppy', emoji: '🐶', name: 'Puppy' },
    { id: 'kitty', emoji: '🐱', name: 'Kitty' },
    { id: 'panda', emoji: '🐼', name: 'Panda' },
    { id: 'koala', emoji: '🐨', name: 'Koala' },
    { id: 'chick', emoji: '🐥', name: 'Baby Chick' },
    { id: 'unicorn', emoji: '🦄', name: 'Unicorn' },
    { id: 'elephant', emoji: '🐘', name: 'Elephant' },
    { id: 'piggy', emoji: '🐷', name: 'Piggy' },
    { id: 'duck', emoji: '🦆', name: 'Ducky' },
    { id: 'bottle', emoji: '🍼', name: 'Baby Bottle' },
    { id: 'carousel', emoji: '🎠', name: 'Carousel Horse' },
    { id: 'balloon', emoji: '🎈', name: 'Balloon' },
    { id: 'bow', emoji: '🎀', name: 'Pink Bow' },
    { id: 'heart', emoji: '💖', name: 'Sparkly Heart' },
    { id: 'flower', emoji: '🌸', name: 'Flower' },
    { id: 'rainbow', emoji: '🌈', name: 'Rainbow' },
    { id: 'fire-truck', emoji: '🚒', name: 'Fire Truck' },
    { id: 'firefighter', emoji: '👩‍🚒', name: 'Firefighter' },
    { id: 'train', emoji: '🚂', name: 'Choo-choo Train' },
    { id: 'train-car', emoji: '🚃', name: 'Train Carriage' },
    { id: 'tram', emoji: '🚋', name: 'Tram' },
    { id: 'cupcake', emoji: '🧁', name: 'Cupcake' },
  ],
  memoryIcons: ['🧸', '🚒', '🚂', '🐰', '🐶', '🐱', '🐼', '🦄', '🐥', '🎈'],
  levelTitles: [
    'Little Cuddle Bug', 'Teddy Friend', 'Choo-choo Helper', 'Bunny Buddy', 'Fire Truck Friend',
    'Train Conductor', 'Rainbow Hugger', 'Little Fire Chief', 'Super Snuggler', 'Queen of Cuddles',
  ],
  wizardTitle: '🧚 The Birthday Fairy',
  wizardIntro: 'Ask the fairy for a cuddly bedtime story about',
  giftTitle: '🎁 Magic Gift Box',
  gifts: [
    'A giant pink teddy bear that gives the BEST hugs! 🧸💖',
    'A choo-choo train that takes all your soft toys to a picnic! 🚂🧺',
    'A pink fire truck that sprays bubbles everywhere! 🚒✨',
    'A bunny that hops and sings you to sleep! 🐰🎶',
    'A puppy that plays peek-a-boo and never gets tired! 🐶💕',
    'A rainbow train carriage full of cupcakes! 🚃🧁',
  ],
  racer: {
    title: '🚂 Teddy Train',
    help: 'Tap the left or right side to move the train and catch the teddies!',
    sprite: 'train',
    treats: ['🧸', '🐰', '🐶', '💖'],
    bonus: '🌈',
    obstacles: ['🌧️'],
    ground: 'rails',
    groundColor: '#FCE7F3',
    edgeColor: '#F9A8D4',
    lineColor: '#A855F7',
  },
  hide: {
    title: '🙈 Peek-a-boo!',
    help: 'Watch where the toy hides, then tap the box to find it!',
    toys: [
      { id: 'teddy', emoji: '🧸', name: 'Teddy' },
      { id: 'bunny', emoji: '🐰', name: 'Bunny' },
      { id: 'puppy', emoji: '🐶', name: 'Puppy' },
      { id: 'kitty', emoji: '🐱', name: 'Kitty' },
      { id: 'panda', emoji: '🐼', name: 'Panda' },
      { id: 'chick', emoji: '🐥', name: 'Baby Chick' },
    ],
    coverEmoji: '🎀',
  },
  fire: {
    title: '🚒 Fire Truck Rescue',
    buildings: ['🏠', '🏡', '🏰', '🏫', '🏪', '🏥'],
  },
  coloringPictures: ['teddy', 'cake', 'train', 'fire-truck'],
};

/** Rockets, planets, aliens and robots — in lavender and night-sky blues. */
const space: Theme = {
  label: '🚀 Space',
  blurb: 'Rockets, planets, aliens and robots',
  pageBg: 'bg-gradient-to-b from-violet-200 via-indigo-100 to-sky-100',
  titleGradient: 'from-indigo-600 via-violet-500 to-sky-500',
  heading: 'text-indigo-700',
  accentText: 'text-violet-600',
  mutedText: 'text-slate-600',
  cardBorder: 'border-indigo-200',
  softPanel: 'bg-indigo-50 border-indigo-200',
  button: 'bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600',
  digitBorder: 'border-indigo-400',
  digitText: 'text-indigo-600',
  chipActive: 'bg-indigo-500 border-indigo-300 text-white',
  progressFill: 'bg-gradient-to-r from-sky-400 to-indigo-500',
  track: 'bg-slate-700',
  trackFill: 'bg-indigo-600',
  trackStyle: 'stars',
  cakeTop: 'bg-indigo-300',
  cakeBottom: 'bg-violet-400',
  heroEmoji: '🚀',
  rideEmoji: '🚀',
  rideFacesRight: true,
  goalEmoji: '🪐',
  bonusEmoji: '🌟',
  journeyName: 'Space trip',
  ageBadge: 'Birthday Astronaut 🧑‍🚀',
  decor: ['⭐', '🌙', '🪐', '✨', '🛸', '🌟'],
  balloonColors: ['#6366F1', '#8B5CF6', '#0EA5E9', '#14B8A6', '#F59E0B', '#EC4899', '#3B82F6'],
  confettiColors: ['#6366F1', '#8B5CF6', '#0EA5E9', '#FACC15', '#F472B6', '#2DD4BF'],
  stickers: [
    { id: 'rocket', emoji: '🚀', name: 'Rocket' },
    { id: 'ufo', emoji: '🛸', name: 'UFO' },
    { id: 'planet', emoji: '🪐', name: 'Ringed Planet' },
    { id: 'moon', emoji: '🌙', name: 'Moon' },
    { id: 'full-moon', emoji: '🌕', name: 'Full Moon' },
    { id: 'moon-face', emoji: '🌝', name: 'Moon Face' },
    { id: 'star', emoji: '⭐', name: 'Star' },
    { id: 'glowing-star', emoji: '🌟', name: 'Glowing Star' },
    { id: 'shooting-star', emoji: '🌠', name: 'Shooting Star' },
    { id: 'sparkles', emoji: '✨', name: 'Sparkles' },
    { id: 'dizzy', emoji: '💫', name: 'Star Dust' },
    { id: 'comet', emoji: '☄️', name: 'Comet' },
    { id: 'earth', emoji: '🌍', name: 'Planet Earth' },
    { id: 'sun', emoji: '🌞', name: 'Sunshine' },
    { id: 'galaxy', emoji: '🌌', name: 'Galaxy' },
    { id: 'alien', emoji: '👽', name: 'Friendly Alien' },
    { id: 'space-invader', emoji: '👾', name: 'Space Buddy' },
    { id: 'robot', emoji: '🤖', name: 'Robot' },
    { id: 'robot-arm', emoji: '🦾', name: 'Robot Arm' },
    { id: 'astronaut', emoji: '🧑‍🚀', name: 'Astronaut' },
    { id: 'satellite', emoji: '🛰️', name: 'Satellite' },
    { id: 'telescope', emoji: '🔭', name: 'Telescope' },
    { id: 'crystal-ball', emoji: '🔮', name: 'Magic Orb' },
    { id: 'compass', emoji: '🧭', name: 'Star Compass' },
  ],
  memoryIcons: ['🚀', '🛸', '🪐', '🌙', '👽', '🤖', '⭐', '☄️', '🌍', '🛰️'],
  levelTitles: [
    'Space Cadet', 'Moon Walker', 'Star Hopper', 'Rocket Pilot', 'Comet Chaser',
    'Planet Explorer', 'Galaxy Ranger', 'Star Captain', 'Cosmic Hero', 'Commander of the Universe',
  ],
  wizardTitle: '🧑‍🚀 The Space Storyteller',
  wizardIntro: 'Ask for an out-of-this-world story about',
  giftTitle: '🎁 Mystery Space Box',
  gifts: [
    'A rocket with a bedroom inside, so you can sleep on the Moon! 🚀🌙',
    'A friendly alien who only speaks in giggles! 👽😂',
    'A robot that tidies your room AND plays tag! 🤖🏃',
    'A telescope that can see all the way to the planet of ice cream! 🔭🍦',
    'A shooting star you can keep in a jar as a night-light! 🌠✨',
    'A space helmet that lets you talk to dolphins! 🧑‍🚀🐬',
  ],
  racer: {
    title: '🚀 Star Rocket',
    help: 'Tap the left or right side (or use the arrow keys) to switch lanes. Grab ⭐ and 🌟, dodge ☄️ and 👾!',
    sprite: 'rocket',
    treats: ['⭐'],
    bonus: '🌟',
    obstacles: ['☄️', '👾'],
    ground: 'space',
    groundColor: '#1E1B4B',
    edgeColor: '#6366F1',
    lineColor: 'rgba(255, 255, 255, 0.85)',
  },
  hide: {
    title: '🛸 UFO Shuffle',
    help: 'Watch which UFO beams up the space friend, follow it while they whizz around, then pick the right one!',
    toys: [
      { id: 'alien', emoji: '👽', name: 'little alien' },
      { id: 'robot', emoji: '🤖', name: 'robot' },
      { id: 'astronaut', emoji: '🧑‍🚀', name: 'astronaut' },
      { id: 'space-buddy', emoji: '👾', name: 'space buddy' },
      { id: 'moon-face', emoji: '🌝', name: 'happy moon' },
    ],
    coverEmoji: '🛸',
  },
  fire: {
    title: '🚒 Fire Rescue',
    buildings: ['🏠', '🏢', '🏫', '🏪', '🏥', '🏦'],
  },
  coloringPictures: ['rocket', 'cake', 'train', 'fire-truck'],
};

export const THEMES: Record<ThemeName, Theme> = { vehicles, cuddly, space };

/** The order themes are offered in the setup wizard. */
export const THEME_NAMES: ThemeName[] = ['vehicles', 'cuddly', 'space'];

