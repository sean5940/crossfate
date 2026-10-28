// English guide articles. The order follows the en rows of query-research.md. next.config reads this module, so only relative imports are used.
import type { GuideArticle } from "../../server/guides/guide-types";

export const GUIDE_ARTICLES_EN: readonly GuideArticle[] = [
  {
    slug: "birth-time-unknown",
    lang: "en",
    title: "Can I get my birth chart without birth time?",
    summary:
      "What a reading loses when the birth time is missing, and which parts of saju and Western astrology still work from the date alone.",
    shortAnswer:
      "Yes. Without a birth time you lose the saju hour pillar and the Western rising sign, and the rest can still be read.",
    targetQuery: "Can I get my birth chart without birth time",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "What needs the time" },
      {
        kind: "paragraph",
        text: "Saju, the Korean Four Pillars method, builds one pillar each from the year, month, day, and hour of birth. The hour pillar cannot exist without an hour.",
      },
      {
        kind: "paragraph",
        text: "Western astrology has the same gap. The rising sign is the zodiac sign on the eastern horizon at the moment of birth, so it changes about every two hours and cannot be worked out from a date.",
      },
      { kind: "heading", text: "What still works from the date" },
      {
        kind: "paragraph",
        text: "The year, month, and day pillars come from the birth date alone. So do the Sun sign and the life path number in numerology. A missing time leaves all of these intact.",
      },
      {
        kind: "paragraph",
        text: "Crossfate drops the hour pillar and the rising sign when you leave the time blank, builds the result from the rest, and says on screen what was left out.",
      },
      { kind: "heading", text: "Should you guess a time?" },
      {
        kind: "paragraph",
        text: "A guessed time can quietly change the result. An hour pillar spans two hours, so being one slot off gives a different pillar. It is safer to leave the time out. If a parent remembers it or a birth record turns up, add it later and read the result again.",
      },
    ],
  },
  {
    slug: "what-is-saju",
    lang: "en",
    title: "What is saju?",
    summary:
      "A plain explanation of saju, the Korean Four Pillars of Destiny, covering the eight characters, the sixty-cycle naming, and why the year turns at Ipchun.",
    shortAnswer:
      "Saju is the Korean Four Pillars method. It writes your birth year, month, day, and hour as four pairs of characters and reads those eight characters.",
    targetQuery: "What is saju",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "Four pillars, eight characters" },
      {
        kind: "paragraph",
        text: "Saju means four pillars. The year, month, day, and hour of birth each get a pillar. Every pillar holds two characters, a heavenly stem on top and an earthly branch below, which makes eight characters in total.",
      },
      { kind: "heading", text: "Where the characters come from" },
      {
        kind: "paragraph",
        text: "There are ten stems and twelve branches. Pairing them in order produces a cycle of sixty combinations, and years, months, days, and hours all take their names from that same cycle.",
      },
      { kind: "heading", text: "The year turns at Ipchun" },
      {
        kind: "paragraph",
        text: "The saju year does not change on January 1 or on Lunar New Year. It changes at Ipchun, the start of spring, around February 4. Someone born in late January belongs to the previous saju year. Crossfate sets the year pillar by Ipchun as well.",
      },
      {
        kind: "paragraph",
        text: "The eight characters are material for a reading. A reader looks at which character sits in which pillar and how the characters relate, so two readers can word the same chart a little differently.",
      },
    ],
  },
  {
    slug: "saju-vs-astrology",
    lang: "en",
    title: "Is saju astrology?",
    summary:
      "How saju, Western astrology, Thai astrology, and numerology differ in what they start from, set side by side in one table.",
    shortAnswer:
      "Loosely, yes, since both read a birth moment, but they start from different things. Saju converts the calendar date into characters, and Western astrology reads where the planets stood.",
    targetQuery: "Is saju astrology",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "Different starting points" },
      {
        kind: "paragraph",
        text: "Saju starts from the calendar. The year, month, day, and hour of birth become eight characters, and the reading works on those. Western astrology starts from the sky and asks which sign the Sun, Moon, and planets were in.",
      },
      {
        kind: "paragraph",
        text: "Thai astrology starts from the weekday of birth, and numerology works with the numbers in the birth date. The table sets the four side by side.",
      },
      {
        kind: "compare",
        rows: [
          {
            system: "Saju",
            basedOn: "Eight characters converted from the birth year, month, day, and hour",
            looksAt: "The element of each character and how the characters relate",
          },
          {
            system: "Western astrology",
            basedOn: "Positions of the heavenly bodies at the birth moment",
            looksAt: "Sun sign, Moon, rising sign, and other placements",
          },
          {
            system: "Thai astrology",
            basedOn: "Weekday of birth",
            looksAt: "Eight places filled in order starting from the birth weekday",
          },
          {
            system: "Numerology",
            basedOn: "Digits of the birth date",
            looksAt: "The life path number from adding the digits down",
          },
        ],
      },
      { kind: "heading", text: "No winner among them" },
      {
        kind: "paragraph",
        text: "Because the four start from different material, none of them can grade another. Read the same person through all four and some points agree while others differ. Start with the one you are curious about, then compare it with the rest.",
      },
    ],
  },
  {
    slug: "lunar-or-solar-birthday",
    lang: "en",
    title: "Is my birthday lunar or solar calendar?",
    summary:
      "How to tell which calendar your birthday uses and how to enter a lunar birthday, including a leap month, for a saju reading.",
    shortAnswer:
      "Most official records use the solar calendar. If your family celebrates by the lunar calendar, enter it as lunar and mark a leap month if there was one.",
    targetQuery: "Is my birthday lunar or solar calendar",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "Which calendar is yours" },
      {
        kind: "paragraph",
        text: "A birth certificate or passport usually gives a solar date. Some families, especially in Korea and China, mark birthdays by the lunar calendar instead, so the date they celebrate can fall on a different solar day. If you are unsure, check the date on your birth records first.",
      },
      { kind: "heading", text: "How saju uses the date" },
      {
        kind: "paragraph",
        text: "Saju is calculated from the solar date. The month pillar changes at solar terms, not at the start of a lunar month, so lunar day 1 does not by itself start a new month pillar.",
      },
      {
        kind: "paragraph",
        text: "Crossfate accepts a lunar birthday. Choose lunar on the input screen and it converts the date to solar before calculating. If you were born in a leap month, mark it. Without the mark the date is read as the ordinary month with the same number, which lands about a month away.",
      },
      {
        kind: "paragraph",
        text: "A solar birthday can be entered as it is. Once the date is right, the choice of calendar does not change the result.",
      },
    ],
  },
  {
    slug: "zodiac-year-cutoff",
    lang: "en",
    title: "Does Chinese zodiac start in February?",
    summary:
      "Why the Chinese zodiac animal can differ between Lunar New Year and Ipchun, and which dates fall in the gap.",
    shortAnswer:
      "In saju the animal changes at Ipchun, around February 4. The popular rule uses Lunar New Year, so people born between the two dates can get different animals.",
    targetQuery: "Does Chinese zodiac start in February",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "The animal is a branch of the year" },
      {
        kind: "paragraph",
        text: "Each zodiac animal stands for one of the twelve earthly branches: Rat for the first, Ox for the second, Tiger for the third, and so on. In saju the year branch sits in the year pillar, and that pillar rolls over to a new year only after Ipchun.",
      },
      { kind: "heading", text: "Two different dates" },
      {
        kind: "paragraph",
        text: "Lunar New Year follows the lunar calendar, so it moves between late January and mid February. Ipchun is a solar term and stays close to February 4 every year. In some years Lunar New Year comes first and in others Ipchun does.",
      },
      {
        kind: "paragraph",
        text: "When Lunar New Year comes first, anyone born in between has already started the new animal by the popular rule but still belongs to the previous one by the saju rule.",
      },
      { kind: "heading", text: "Which one to use" },
      {
        kind: "paragraph",
        text: "For a saju reading, use Ipchun. Crossfate sets the year pillar that way. If your birthday is in early February and the animal is unclear, enter the date and check your year pillar.",
      },
    ],
  },
];
