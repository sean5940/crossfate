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
  {
    slug: "five-elements",
    lang: "en",
    title: "What are the five elements in the Chinese zodiac?",
    summary:
      "The five elements of wood, fire, earth, metal, and water, how each saju character carries one, and how a reading uses the count.",
    shortAnswer:
      "They are wood, fire, earth, metal, and water. Every one of the eight characters in a saju chart belongs to one of them.",
    targetQuery: "What are the five elements in the Chinese zodiac",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "Five qualities" },
      {
        kind: "paragraph",
        text: "The five elements are wood, fire, earth, metal, and water. Older East Asian thinking described change in the world as these five qualities supporting and pushing against each other. Saju puts that idea onto its characters.",
      },
      { kind: "heading", text: "Each character carries one" },
      {
        kind: "paragraph",
        text: "The ten stems and twelve branches each belong to an element. The stems Gap and Eul are wood, Byeong and Jeong are fire, Mu and Gi are earth, Gyeong and Sin are metal, and Im and Gye are water. Convert a chart's eight characters this way and you can count how many of each element it holds.",
      },
      { kind: "heading", text: "How a reading uses them" },
      {
        kind: "paragraph",
        text: "Readers describe wood as feeding fire and water as damping fire. A reading looks at which elements appear often, which are scarce, and which sit next to each other in the chart.",
      },
      {
        kind: "paragraph",
        text: "The count is a clue for reading, not a figure that fixes anyone's day or future. The same chart can be worded a little differently by different readers.",
      },
    ],
  },
  {
    slug: "day-master",
    lang: "en",
    title: "What is my day master?",
    summary:
      "Where the day master sits in a saju chart, the ten stems it can be, and why readers treat it as the starting point for the other seven characters.",
    shortAnswer:
      "Your day master is the top character of your day pillar, the pillar for the day you were born. Saju readings treat it as the point that stands for you.",
    targetQuery: "What is my day master",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "The top character of the day pillar" },
      {
        kind: "paragraph",
        text: "The day pillar has two characters, a stem on top and a branch below. The stem is the day master. If your day pillar is Gap-ja, your day master is Gap.",
      },
      { kind: "heading", text: "Ten possible day masters" },
      {
        kind: "paragraph",
        text: "There are ten stems, Gap, Eul, Byeong, Jeong, Mu, Gi, Gyeong, Sin, Im, and Gye, so a day master is one of ten. Each carries one element and one polarity. Gap is yang wood, Eul is yin wood, Byeong is yang fire, and the rest pair up the same way.",
      },
      { kind: "heading", text: "Why it is the reference point" },
      {
        kind: "paragraph",
        text: "A chart has eight characters, and their relations only make sense once one of them is the fixed point. Saju takes the stem of the birth day as the self and asks what position the other seven hold relative to it.",
      },
      {
        kind: "paragraph",
        text: "Finding it needs only the day pillar, and the day pillar comes from the birth date. You can know your day master even if you do not know your birth time.",
      },
    ],
  },
  {
    slug: "rising-sign",
    lang: "en",
    title: "What is a rising sign?",
    summary:
      "What the rising sign or ascendant is, why it shifts about every two hours, and why a birth time is needed to find it.",
    shortAnswer:
      "Your rising sign is the zodiac sign that was rising over the eastern horizon when you were born. It needs a birth time, and the birth place matters as well.",
    targetQuery: "What is a rising sign",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "The sign on the eastern horizon" },
      {
        kind: "paragraph",
        text: "The Earth turns once a day, so the twelve zodiac signs rise over the eastern horizon one after another. The sign that had risen at your moment of birth is your rising sign, also called the ascendant.",
      },
      { kind: "heading", text: "Time and place both matter" },
      {
        kind: "paragraph",
        text: "One sign stays above the horizon for a little over two hours, so a small change in birth time can change the rising sign. Location matters too, because at the same clock time a different latitude and longitude shows a different sign on the horizon.",
      },
      { kind: "heading", text: "Not the same as a Sun sign" },
      {
        kind: "paragraph",
        text: "The sign people usually quote is the Sun sign, which depends only on the birth date. Two people born on the same day share a Sun sign but can have different rising signs.",
      },
      {
        kind: "paragraph",
        text: "Without a birth time the rising sign cannot be worked out. In that case Crossfate leaves it out and builds the result from the rest.",
      },
    ],
  },
  {
    slug: "life-path-number",
    lang: "en",
    title: "How to calculate life path number",
    summary:
      "The steps for adding a birth date down to a life path number, the master numbers 11, 22, and 33 where you stop, and two worked dates.",
    shortAnswer:
      "Add every digit of your birth date, then keep adding until one digit is left. If you reach 11, 22, or 33, stop there.",
    targetQuery: "How to calculate life path number",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "The steps" },
      {
        kind: "paragraph",
        text: "In numerology the life path number comes from the birth date. Write out the digits of the year, month, and day and add them all. If the total has two or more digits, add its digits again, and repeat until one digit remains.",
      },
      { kind: "heading", text: "Stop at 11, 22, and 33" },
      {
        kind: "paragraph",
        text: "If a total comes out as 11, 22, or 33, it is not reduced further. These three are called master numbers, and by convention 11 is not turned into 1+1=2.",
      },
      { kind: "heading", text: "Two worked dates" },
      {
        kind: "paragraph",
        text: "Take May 14, 1990. The digits are 1, 9, 9, 0, 0, 5, 1, 4 and they add up to 29. Adding 2+9 gives 11, which is a master number, so the life path number is 11.",
      },
      {
        kind: "paragraph",
        text: "Take March 27, 1985. The digits 1+9+8+5+0+3+2+7 add up to 35, and 3+5 is 8, so the life path number is 8. To check your own, add the digits a second time and see that you get the same value.",
      },
    ],
  },
  {
    slug: "compatibility",
    lang: "en",
    title: "What is saju compatibility?",
    summary:
      "What saju compatibility compares between two people, which parts of the charts it looks at, and why it stops short of calling a pair good or bad.",
    shortAnswer:
      "It sets two people's saju charts side by side and reads how their characters and elements relate. It does not rule on whether a pair is right or wrong.",
    targetQuery: "What is saju compatibility",
    datePublished: "2026-10-28",
    dateModified: "2026-10-28",
    body: [
      { kind: "heading", text: "Two charts side by side" },
      {
        kind: "paragraph",
        text: "Compatibility needs both birth dates. Each person gets a chart of eight characters, and the reading looks at how one person's characters connect to the other's.",
      },
      { kind: "heading", text: "What gets compared" },
      {
        kind: "paragraph",
        text: "Readers look at whether the elements support or clash with each other, and whether one person supplies an element the other lacks. The relation between the two day masters is another common point.",
      },
      { kind: "heading", text: "Not a verdict" },
      {
        kind: "paragraph",
        text: "Saying a pair fits well means they find many things easy, and a mismatch somewhere does not mean they should not be together. The reading is most useful for seeing where two people understand each other quickly and where they move differently.",
      },
      {
        kind: "paragraph",
        text: "It is fun to read, but it is too thin a basis for deciding whether two people should stay together.",
      },
    ],
  },
];
