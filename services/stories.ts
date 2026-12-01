import type { Kid, Pronoun } from '../config/kids';
import type { Theme, ThemeName } from '../config/themes';
import { ordinal } from '../utils/dates';

/** Everything here is built in: the app never goes online. */

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const PRONOUNS: Record<Pronoun, { they: string; them: string; their: string }> = {
  he: { they: 'he', them: 'him', their: 'his' },
  she: { they: 'she', them: 'her', their: 'her' },
  they: { they: 'they', them: 'them', their: 'their' },
};

interface Words {
  name: string;
  NAME: string;
  happy: string;
  they: string;
  them: string;
  their: string;
}

// Stories are written in the past tense so they read correctly with he, she or they.
const STORIES: Record<ThemeName, Array<(w: Words) => string>> = {
  vehicles: [
    (w) =>
      `🏎️ VROOM VROOM! On the morning of ${w.their} birthday, ${w.name} found a shiny racing car in the garden — and it could TALK! "${w.happy}, ${w.name}! Ready for the Birthday Grand Prix?" 🎉\n\n${w.name} zoomed around the track, past giraffes 🦒 and over a bridge made of chocolate 🍫. At the station, a super-fast bullet train 🚄 was waiting for a race. 3… 2… 1… GO! It was neck and neck — but ${w.name} crossed the finish line first! 🏁\n\nThe crowd cheered "HAPPY BIRTHDAY ${w.NAME}!" and handed ${w.them} the biggest golden trophy ever 🏆 — filled with birthday cake! 🎂`,
    (w) =>
      `🚒 DING DING! The birthday fire truck pulled up with its lights flashing. "We need a brave captain today!" said the fire chief. "${w.happy}, ${w.name}!" 🎉\n\n${w.name} drove through Balloon City 🎈, rescued a kitten stuck on a candy-cane lamp post 🐱, and sprayed rainbow bubbles all over the park 🌈. Then a steam train 🚂 chugged up carrying a mountain of presents 🎁 with ${w.name}'s name on every single one!\n\nEveryone cheered "HOORAY FOR ${w.NAME}!" 🥳`,
    (w) =>
      `🚌 The birthday bus was no ordinary bus — it could FLY! ✈️ "${w.happy}, ${w.name}! Where shall we go?" asked the driver.\n\n${w.name} pointed at the clouds ☁️, and up they went! They waved at birds 🐦, raced a rainbow 🌈 and parked on a fluffy cloud for a picnic of sandwiches and ice cream 🍦.\n\nWhen the bus landed back home, all ${w.their} friends were waiting with balloons 🎈 shouting "HAPPY BIRTHDAY ${w.NAME}!" What a ride! 🎉`,
  ],
  cuddly: [
    (w) =>
      `🧸 Wake up, ${w.name}! It's your birthday! Teddy gave you a big, soft hug. 🤗\n\nToot toot! 🚂 A pink choo-choo train came to the door. "All aboard!" Teddy, Bunny 🐰 and Puppy 🐶 jumped on with ${w.name}. Choo-choo! Choo-choo!\n\nThe train stopped at a park full of balloons 🎈 and a big birthday cake 🎂. "${w.happy}, ${w.name}!" everyone sang. ${w.name} blew out the candles — whoosh! 💨 Then everyone had a big cuddle. 💖`,
    (w) =>
      `🌈 One sparkly morning, a rainbow unicorn named Twinkle tapped on ${w.name}'s window. "${w.happy}, ${w.name}! There's a party in the clouds — just for you!" 🎉\n\nThey galloped across the rainbow 🌈 to a castle made of cupcakes 🧁. Butterflies 🦋 danced, flowers 🌸 sang, and all the soft toys came along too 🧸🐰.\n\nEveryone cheered "HAPPY BIRTHDAY ${w.NAME}!" ✨ It was the most magical day ever! 💖`,
    (w) =>
      `🚒 Nee-naw, nee-naw! A shiny fire truck came down the street. "We're here for ${w.name}'s birthday!" said the friendly firefighter. 👩‍🚒\n\n${w.name} climbed up with ${w.their} teddy 🧸 and rang the big bell — DING DING! 🔔 The fire truck sprayed bubbles everywhere, and all the soft toys danced. 🐰🐻🐱\n\n"${w.happy}, ${w.name}!" Then everyone went home for cake 🎂 and big birthday hugs. 🤗💖`,
  ],
  space: [
    (w) =>
      `🚀 3… 2… 1… BLAST OFF! On ${w.their} birthday, ${w.name} zoomed into space in a shiny silver rocket. "${w.happy}, ${w.name}!" beeped the robot co-pilot. 🤖\n\nThey flew past the Moon 🌙, waved at Saturn's rings 🪐 and landed on a planet made of bouncy marshmallows! A family of friendly aliens 👽 came out with a cake shaped like a star ⭐.\n\nAll the stars in the sky twinkled "HAPPY BIRTHDAY ${w.NAME}!" ✨ What an out-of-this-world birthday! 🎉`,
    (w) =>
      `🔭 That night, ${w.name} looked through a magic telescope and saw a tiny UFO 🛸 flashing a message: "${w.happy.toUpperCase()}, ${w.NAME}!" 🎉\n\nWHOOSH! The UFO beamed ${w.them} up for a birthday tour of the galaxy 🌌. ${w.name} rode a comet ☄️, played tag with shooting stars 🌠 and bounced on the Moon 🌕 — boing, boing!\n\nBack home, ${w.name} found a glowing star ⭐ on the pillow, with a note: "For the brightest star in the universe." 💫`,
    (w) =>
      `🧑‍🚀 Mission Control calling! "Captain ${w.name}, your birthday mission is ready!" 🎉\n\n${w.name} put on ${w.their} space helmet and floated through the space station, collecting birthday stars ⭐ from every window. A robot band 🤖 played a song, and the astronauts did birthday cartwheels in zero gravity! 🤸\n\nAt the end, everyone shouted "${w.happy}, ${w.NAME}!" and launched fireworks 🎆 that spelled out ${w.name}'s name across the sky. Mission complete! 🚀`,
  ],
};

export function birthdayStory(kid: Kid, theme: ThemeName, age?: number): string {
  const p = PRONOUNS[kid.pronoun];
  return pick(STORIES[theme])({
    name: kid.name,
    NAME: kid.name.toUpperCase(),
    happy: age ? `Happy ${ordinal(age)} birthday` : 'Happy birthday',
    ...p,
  });
}

export const mysteryGift = (theme: Theme): string => pick(theme.gifts);
