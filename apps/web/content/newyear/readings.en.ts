/**
 * English edition of the New Year readings (ADR-0077 section 6).
 *
 * The 144 gua readings live in eight files, one per upper trigram, like the Korean originals
 * in `packages/narrate/src/newyear`. This file must stay free of Hangul, comments included.
 */
import type { SamjaeStage } from "@crossfate/engines";
import type { TojeongReading } from "@crossfate/narrate";

import { TOJEONG_READINGS_EN_1 } from "./tojeong-en-1";
import { TOJEONG_READINGS_EN_2 } from "./tojeong-en-2";
import { TOJEONG_READINGS_EN_3 } from "./tojeong-en-3";
import { TOJEONG_READINGS_EN_4 } from "./tojeong-en-4";
import { TOJEONG_READINGS_EN_5 } from "./tojeong-en-5";
import { TOJEONG_READINGS_EN_6 } from "./tojeong-en-6";
import { TOJEONG_READINGS_EN_7 } from "./tojeong-en-7";
import { TOJEONG_READINGS_EN_8 } from "./tojeong-en-8";

/** Keys match the 144 entries of `ALL_GUA_KEYS`. */
export const TOJEONG_READINGS_EN: Readonly<Record<string, TojeongReading>> = {
  ...TOJEONG_READINGS_EN_1,
  ...TOJEONG_READINGS_EN_2,
  ...TOJEONG_READINGS_EN_3,
  ...TOJEONG_READINGS_EN_4,
  ...TOJEONG_READINGS_EN_5,
  ...TOJEONG_READINGS_EN_6,
  ...TOJEONG_READINGS_EN_7,
  ...TOJEONG_READINGS_EN_8,
};

/** Year to twelve readings, in branch order from Rat to Pig. */
export const DDI_YEAR_READINGS_EN: Readonly<Record<number, readonly string[]>> = {
  2027: [
    "In 2027, the Rat (Jwi) does better listening than talking. In spring, other people's favors can push your own work back. In summer, someone you haven't seen in ages writes first to ask how you are. In autumn, the notes and receipts you kept turn out to be useful. At winter gatherings, the nights you leave early are more fun than the ones you see through to the end.",
    "In 2027, the Ox (So) tries a new way of doing things. In spring you are teamed up with someone who sees things differently, and the first few weeks feel slow. By summer you split the work by what each of you does well, and the arguing dies down. In autumn you get a chance to teach someone a job you used to do alone. Flip back through your calendar in winter and you will find two or three new skills written there.",
    "In 2027, the Tiger (Horangi) slows down to walk in step. Of the things you start in early spring, picking just one out of three will still keep you busy. In summer, a plan you phoned someone about first leads somewhere fun. In autumn, a younger friend or sibling comes to you with a problem. In winter, be honest about what you didn't finish and set a new date for it.",
    "In 2027, the Rabbit (Tokki) meets several kindred spirits. A group you join in spring brings you a partner who is easy to talk to. In summer your plans overlap, so it is fine to sit out every other one. In autumn you show other people something you made together. In winter, write down the names of people you are grateful to and hand them a note, even a short one.",
    "In 2027, the Dragon (Yong) cuts a big plan into small steps. Goals set in spring need to be split week by week before you can get your hands on them. In summer you are put in charge of something you used to only watch. In autumn, when someone asks how it is going, showing just what is done is enough. By winter, the parts that strayed from the first plan make the best stories.",
    "In 2027, the Snake (Baem) shares what it kept to itself. In spring, a short remark you make in a meeting or a club gets picked up. In summer more work comes your way, so ask about the deadline first. Autumn is a good time to reopen something you once stopped learning halfway. By winter there is one more person you trust enough to talk to openly.",
    "In 2027, the Horse (Mal) spends many days out and about. A short outing in spring turns into the start of a new hobby. In summer someone who works well with you shows up, and the job is done early. In autumn, a run of days away from home leaves your family missing you. In winter, sit down in one place, sort through your photos, and look back on the year slowly.",
    "In 2027, the Goat (Yang) greets the year of its own sign. Think back to what you loved twelve years ago and you will see what to choose this year. In spring, change starts close by, with a closet or a desk. In summer, what others picked for you and what you picked yourself don't match, and you hesitate. Through autumn and winter you try out your own choices, one after another.",
    "In 2027, the Monkey (Wonsungi) starts for fun and keeps going. In spring you tag along with a friend and learn a new tool or game. In summer there is a day when your jokes run long and the other person can't get a word in. In autumn you help someone with a skill you know by heart. In winter, look over everything you have started and choose two things to continue.",
    "In 2027, the Rooster (Dak) picks where to be thorough. In spring you are the first to spot a date or a number someone else missed. In summer you try to handle everything yourself, and your evenings get shorter. In autumn you hand half of it to someone you trust, and things still run well. One weekend day you leave empty in winter becomes the day you remember most.",
    "In 2027, the Dog (Gae) weighs loyalty against its own time. In spring your weekends fill up with helping a close friend move or run an event. In summer you struggle to say no just once, and the other person understands right away. In autumn someone you once helped reaches out to help you. In winter, write down the plans you make for yourself first.",
    "In 2027, the Pig (Dwaeji) often sits down with company. In spring, a casual \"let's eat sometime\" becomes a real plan. In summer you meet someone to share a favorite pastime with. In autumn you keep picking up the bill and your wallet gets thin, so it is better to take turns. In winter you talk over the next trip with the three people you saw most this year.",
  ],
};

export const SAMJAE_STAGE_TEXTS_EN: Readonly<Record<SamjaeStage, string>> = {
  none: "This is not a samjae year for this sign. Samjae is an old way of counting in which each sign has a run of three years that comes around once every twelve years. This sign is outside those three years.",
  deul: "This is a deul-samjae year. That is the name for the first of the three years counted as samjae. Take it as a time to look around the house and catch up on old promises. If you have something new to begin, write down the order and start one thing at a time.",
  nul: "This is a nul-samjae year. It is the second of the three years, and the name means staying. Think of it as a year to carry on with what you are doing and check for anything you left out. Marking your days off on the calendar ahead of time makes it easier to relax.",
  nal: "This is a nal-samjae year. It is the last of the three years, and the name means going out. Think of it as a good time to finish, one by one, what you put off over the past two years. When the year ends, you could share a meal with someone close to round it off.",
};

export const BASIS_SPLIT_TEXT_EN: string =
  "You have two zodiac signs because you were born between Ipchun (the start of spring) and Seollal (Lunar New Year). Some people count the new year from Ipchun and others from Seollal, and both ways are in use. If your family has always called you by one sign, read that one first.";

export const TOJEONG_BASIS_TEXT_EN: string =
  "Tojeong Bigyeol finds your reading from your lunar birthday and your Korean counting age. The upper number is your counting age plus the year number of the year you are asking about, divided by 8, keeping the remainder. The middle number is the count of days in your birth month in that year plus its month number, divided by 6, keeping the remainder. The lower number is your birth day plus its day number, divided by 3, keeping the remainder. If nothing is left over, the divisor itself is used. The days in the month and the year, month and day numbers all come from the calendar of the year you are asking about.";

export const DDI_BASIS_TEXT_EN: string =
  "There are two ways to count the day the zodiac sign changes. One is Ipchun, when spring begins, and the other is Seollal, the first day of the lunar year. If you were born between the two dates, your sign depends on which one you use. That is why we count both ways and show you both.";

export const NEWYEAR_DISCLAIMER_EN: string =
  "For entertainment and reference only. Make important decisions on your own.";

/** Every text in the English edition, flattened. Tests use it to look for leftover Hangul. */
export function listNewyearTextsEn(): readonly string[] {
  return [
    ...Object.values(TOJEONG_READINGS_EN).flatMap(({ overview, months }) => [overview, ...months]),
    ...Object.values(DDI_YEAR_READINGS_EN).flat(),
    ...Object.values(SAMJAE_STAGE_TEXTS_EN),
    BASIS_SPLIT_TEXT_EN,
    TOJEONG_BASIS_TEXT_EN,
    DDI_BASIS_TEXT_EN,
    NEWYEAR_DISCLAIMER_EN,
  ];
}
