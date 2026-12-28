// English guide articles. The order follows the en rows of query-research.md. next.config reads this module, so only relative imports are used.
import type { GuideArticle } from "../../server/guides/guide-types";

export const GUIDE_ARTICLES_EN: readonly GuideArticle[] = [
  {
    slug: "birth-time-unknown",
    lang: "en",
    title: "Can I get my birth chart without birth time?",
    summary:
      "What you can still read without a birth time and what drops out. We also ran one made-up birthday through every hour from 12 AM to 11 PM and looked up where a birth time may be on file.",
    shortAnswer:
      "Yes. Your birth date alone gives you your Sun sign, usually your Moon sign, and six of the eight characters in a saju chart. What you lose is the rising sign and the hour pillar. Don't make up a time. On our birth form, check “I don't know” instead.",
    targetQuery: "Can I get my birth chart without birth time",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "What drops out of a chart without a birth time?" },
      {
        kind: "paragraph",
        text: "Two things go missing. One is the rising sign, the zodiac sign that was coming up in the east when you were born. In a full Western chart the houses usually start from it, so they go too. The other is the hour pillar, the two characters for your birth hour in saju, the Korean Four Pillars (BaZi in Chinese). The rest comes from your date, or from a close estimate. Here is what Crossfate does with each part.",
      },
      {
        kind: "table",
        caption: "What happens to each part without a birth time",
        head: ["Part", "Without a time", "When the time matters"],
        rows: [
          ["Sun sign", "Worked out for noon", "The Sun changed signs that day"],
          ["Moon sign", "Worked out for noon", "The Moon changed signs that day (about 4 days in 10)"],
          ["Rising sign", "Missing", "Always"],
          ["Year and month pillars", "Still there", "A solar term began that day"],
          ["Day pillar", "Still there", "You were born around midnight"],
          ["Hour pillar", "Missing", "Always"],
          ["Life path number", "Still there", "Never"],
          ["Thai birth day", "Goes by the calendar", "You were born on a Wednesday, or before 6 AM"],
        ],
      },
      {
        kind: "paragraph",
        text: "The month pillar changes at a solar term, a moment set by the position of the Sun. Twelve of them a year start a new month. On September 7, 2000, the term called Baengno began at 4:59 PM in Korea. Anyone born before that has a Gap-sin month, and anyone born after has an Eul-yu month. If you leave the time blank, we count the whole day as the new month, which gives Eul-yu. One of the twelve is Ipchun, the start of spring, around February 4. It changes the year pillar too, and the animal that goes with it.",
      },
      {
        kind: "paragraph",
        text: "Crossfate also reads Thai astrology, which splits Wednesday into day and night. Night runs from 6 PM until just before 6 AM the next morning. Without a time, we count you as born during the day.",
      },
      { kind: "heading", text: "How much can the birth hour change?" },
      {
        kind: "paragraph",
        text: "We made up a birthday, September 21, 2000, in Seoul, and entered it once for every hour from 12 AM to 11 PM. We got twelve different hour pillars and all twelve rising signs. Crossfate has 32 result types, and this one birthday landed on five of them. The sun in Seoul runs about 32 minutes behind the clock, so we take that off before setting the hour pillar. Where a box shows two answers, the first goes with the earlier hour.",
      },
      {
        kind: "table",
        caption: "September 21, 2000 in Seoul, hour by hour",
        head: ["Time entered", "Hour pillar", "Rising sign", "Type"],
        rows: [
          ["12, 1 AM", "Gyeong-ja", "Cancer", "Dawn Swallow, Dewdrop Otter"],
          ["2, 3 AM", "Sin-chuk", "Leo", "Early Frost Lynx"],
          ["4, 5 AM", "Im-in", "Leo, Virgo", "Dawn Swallow"],
          ["6, 7 AM", "Gye-myo", "Virgo, Libra", "Dawn Swallow"],
          ["8, 9 AM", "Gap-jin", "Libra, Scorpio", "Dawn Swallow"],
          ["10, 11 AM", "Eul-sa", "Scorpio", "Dawn Swallow"],
          ["12, 1 PM", "Byeong-o", "Sagittarius", "Dawn Swallow"],
          ["2, 3 PM", "Jeong-mi", "Capricorn", "Early Field Ox"],
          ["4, 5 PM", "Mu-sin", "Aquarius", "Spring Brook Squirrel"],
          ["6, 7 PM", "Gi-yu", "Pisces, Aries", "Spring Brook Squirrel"],
          ["8, 9 PM", "Gyeong-sul", "Taurus", "Spring Brook Squirrel"],
          ["10, 11 PM", "Sin-hae", "Gemini", "Spring Brook Squirrel"],
        ],
      },
      {
        kind: "paragraph",
        text: "The year pillar (Gyeong-jin) and the month pillar (Eul-yu) were the same all 24 times. The day pillar was Im-o 23 times. Only 12 AM sharp gave Sin-sa, the day before. The Moon moved from Gemini into Cancer between 1 PM and 2 PM. With the time left blank, the type is Dawn Swallow, and 11 of the 24 hours gave the same one.",
      },
      {
        kind: "paragraph",
        text: "Some birthdays move around more than this one and some less. We ran all 3,653 days from 1991 through 2000 the same way. On average, a single day gave 5.8 types. Only 32 days gave one type at every hour.",
      },
      { kind: "heading", text: "Can I just enter 12 AM or 12 PM?" },
      {
        kind: "paragraph",
        text: "It's better not to. You'd get a rising sign and an hour pillar for a moment you probably weren't born in, and they would be mixed into your reading. 12 AM can even change your birth day. In Seoul, 12 AM corrected to the sun is 11:27 PM the night before, so the day pillar comes out one day early. In New York on that same September date it's 11:03 PM, because daylight saving time comes off as well.",
      },
      { kind: "heading", text: "What if I only know it was “around 8 in the morning”?" },
      {
        kind: "paragraph",
        text: "We used the same 3,653 days to see how much a wrong guess matters. One hour off, the hour pillar changed about half the time and the type about 4 times in 10. Two hours off, the hour pillar always changed and the type changed about 6 times in 10.",
      },
      {
        kind: "paragraph",
        text: "So don't settle on one guess. Enter two or three likely times and compare the results. The parts that never change will hold even if your time is a little off. For our made-up birthday, “it was in the evening” is enough, because every hour from 4 PM to 11 PM gave Spring Brook Squirrel. You can check your Moon sign this way too. Our form uses a 24-hour clock, so type 0000 for the first minute of your birth date and then 2359 for the last. If both give the same Moon sign, that one is yours.",
      },
      { kind: "heading", text: "Where can I find my birth time?" },
      {
        kind: "paragraph",
        text: "In the United States, start with your birth certificate. The national standard form has a box for the time of birth, right after the child's name. The copy in your drawer may still leave it out. What gets printed depends on where you were born and which version you order.",
      },
      {
        kind: "paragraph",
        text: "In New York City only the long form shows the time, and you have to give “time of birth” as your reason for asking. Missouri's long form shows it if it's on record. Pennsylvania prints it on most certificates for births after 1997. For an older one you may have to ask for the time on the application form, and you can't do that online or by phone. Anywhere else in the US, including the rest of New York State, ask the vital records office which copy shows the time before you pay for one.",
      },
      {
        kind: "paragraph",
        text: "In Scotland, every birth entry since 1855 has the time. In England and Wales, the record has it only for twins and other multiple births. If no paper has it, ask your family. When “What time was I born?” gets a shrug, ask about the scene. Was it light out? Had anyone had dinner yet?",
      },
      {
        kind: "paragraph",
        text: "Once you find a time, use that exact time. Our form takes it as four digits on a 24-hour clock, so 3:00 PM is 1500 and 12:20 AM is 0020. Some certificates already use the 24-hour clock. If an old note only says 3:00, find out whether that was the afternoon or the middle of the night. Don't adjust for daylight saving time or for your city. We do that part, and if you do it first it gets counted twice.",
      },
      { kind: "link", to: "method", text: "See the 12 birth hours and how we correct the clock" },
      { kind: "link", to: "date_tool:manse", text: "See your three pillars without a birth time" },
      {
        kind: "sources",
        items: [
          {
            text: "CDC National Center for Health Statistics, U.S. Standard Certificate of Live Birth (PDF)",
            href: "https://www.cdc.gov/nchs/data/dvs/birth11-03final-ACC.pdf",
          },
          {
            text: "CDC, Where to Write for Vital Records (every state's office)",
            href: "https://www.cdc.gov/nchs/w2w/index.htm",
          },
          {
            text: "NYC311, Birth Certificate Order",
            href: "https://portal.311.nyc.gov/article/?kanumber=KA-01012",
          },
          {
            text: "Missouri Department of Health and Senior Services, Vital Records FAQs",
            href: "https://health.mo.gov/data/vitalrecords/faqs.php",
          },
          {
            text: "Pennsylvania Department of Health, Birth Certificate FAQ",
            href: "https://www.pa.gov/agencies/health/programs/vital-records/birth-certificates/faq-birth",
          },
          {
            text: "National Records of Scotland, Statutory Register of Births",
            href: "https://www.nrscotland.gov.uk/learning-and-events/research-guides/statutory-registers-of-births-deaths-and-marriages/statutory-register-of-births",
          },
          {
            text: "Wikipedia, House (astrology)",
            href: "https://en.wikipedia.org/wiki/House_(astrology)",
          },
        ],
      },
    ],
  },
  {
    slug: "lunar-or-solar-birthday",
    lang: "en",
    title: "Is my birthday lunar or solar calendar?",
    summary:
      "How to tell whether your birthday, or a parent's, is on the lunar or the solar calendar. We also show what happens to a saju chart when the two get mixed up.",
    shortAnswer:
      "The date on a US birth certificate or passport is solar, the everyday calendar. If your family celebrates on a date that moves around from year to year, that one is lunar. For a saju chart, convert a lunar birthday to the solar date first, then enter that.",
    targetQuery: "Is my birthday lunar or solar calendar",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "Why would a birthday be lunar?" },
      {
        kind: "paragraph",
        text: "Usually because of family. Many older Koreans and some Chinese families keep birthdays by a lunar calendar, where each month starts at the new moon. Twelve of those months are about 11 days shorter than a solar year. That's why your grandmother's birthday lands on a different day every year on your phone.",
      },
      {
        kind: "paragraph",
        text: "Saju, the Korean Four Pillars, sounds like it should run on the lunar calendar too. It doesn't. Its months change at solar terms, which follow the Sun, and its year changes at the start of spring in early February. We compared the two for all 29,220 days from 1941 through 2020, counting the saju month that opens at the start of spring as month 1. The month numbers matched on 22,065 days. On about one day in four, saju was a month ahead or behind.",
      },
      {
        kind: "paragraph",
        text: "A saju chart has four pillars, for the year, month, day and hour of birth, with two characters each. The day pillar comes from a cycle of sixty names, one name a day. A day keeps its name whichever calendar you write it in. So a lunar date and the solar date for the same day give the same chart.",
      },
      { kind: "heading", text: "What happens if I mix them up?" },
      {
        kind: "paragraph",
        text: "We made up a birthday, March 20, 1993, and read the same numbers three ways. In 1993 lunar month 3 came twice. The first is the regular month and the second is a leap month. All three people were born in Seoul at 10 AM.",
      },
      {
        kind: "table",
        caption: "“March 20, 1993” read three ways",
        head: ["Item", "Solar", "Lunar", "Lunar, leap month"],
        rows: [
          ["Solar date", "March 20", "April 11", "May 11"],
          ["Year pillar", "Gye-yu", "Gye-yu", "Gye-yu"],
          ["Month pillar", "Eul-myo", "Byeong-jin", "Jeong-sa"],
          ["Day pillar", "Gyeong-ja", "Im-sul", "Im-jin"],
          ["Hour pillar", "Sin-sa", "Eul-sa", "Eul-sa"],
          ["Sun sign", "Pisces", "Aries", "Taurus"],
          ["Life path number", "9", "1", "11"],
        ],
      },
      {
        kind: "paragraph",
        text: "Only the year pillar is the same for all three. The Sun sign and the life path number change as well. For a life path number, don't add up the 3 and the 20 of a lunar date. Add the digits of the solar date it converts to. By the sun in Seoul, 10 AM on the clock is about 9:28, and we set the hour pillar from that.",
      },
      {
        kind: "paragraph",
        text: "That wasn't a one-off. From 1941 through 2020 we took every date that exists in both calendars, 28,258 of them, and read each one as solar and then as regular lunar. The lunar day came 19 to 54 days later, 37 on average. Not one pair had the same day pillar. The month pillar matched 1,170 times and the Sun sign 1,175 times. Pick the wrong calendar and you're mostly reading someone else's chart.",
      },
      { kind: "heading", text: "How do I tell which calendar a date is on?" },
      {
        kind: "paragraph",
        text: "It's easy if you know both the date on paper and the lunar birthday your family keeps. Treat the date on paper as solar and convert it to lunar. Say your husband was born in 1993 and his mother cooks him a birthday meal on day 20 of lunar month 3. Here is how to read what you get.",
      },
      {
        kind: "table",
        caption: "Is the date on paper solar or lunar? (family keeps lunar month 3, day 20)",
        head: ["Date on paper", "Converted to lunar", "What it tells you"],
        rows: [
          ["April 11, 1993", "Month 3, day 20", "The paper is solar"],
          ["May 11, 1993", "Leap month 3, day 20", "The paper is solar, and he was born in a leap month"],
          ["March 20, 1993", "Month 2, day 28", "The paper may be showing the lunar numbers"],
          ["June 2, 1993", "Month 4, day 13", "Neither one. Ask his mother"],
        ],
      },
      {
        kind: "paragraph",
        text: "If you're in the third row, convert the numbers on the paper as a lunar date and use the solar date that comes out. Sometimes the number alone tells you. Lunar months never have a day 31, so a birthday on the 31st is solar. The solar calendar has no February 30, so a birthday on 2/30 is lunar. If someone remembers the day of the week, check it against the converted date.",
      },
      {
        kind: "paragraph",
        text: "A US birth certificate or passport uses the solar calendar. Papers from Korea should be solar too, but lunar numbers sometimes got written down as they were. In a case filed in 2018, a family court in Busan said birth dates in the Korean family register go by the solar calendar. It then let someone correct a lunar birthday that had been recorded there. So for an older relative, ask before you trust one document.",
      },
      { kind: "heading", text: "Three things that trip people up" },
      {
        kind: "paragraph",
        text: "The first is leap months and short months. Some lunar years repeat a month number, and the second one is the leap month. That happened 30 times from 1941 through 2020. If you miss it, you land a month too early. Months also run either 29 or 30 days. Of the 990 lunar months in those years, 464 stopped at 29. Leap month 3 of 1993 did, so it has no day 30. If you were born in a leap month, look for the “If leap” line in our converter. If it's missing, that leap month doesn't have the day you typed, so check the date again.",
      },
      {
        kind: "paragraph",
        text: "The second is a birthday in lunar month 12. Most of that month falls in the next solar year. Month 12, day 10 of lunar 1993 is January 21, 1994. In the converter, type the lunar year, 1993. Our birth form takes solar dates only, so there you enter the 1994 date.",
      },
      {
        kind: "paragraph",
        text: "The third is whose lunar calendar it is. Our converter uses the Korean one, and so does every count on this page. China is an hour behind Korea, so a new moon close to midnight can start the month a day apart. That happened in 34 of the 990 months. In 2012 and 2017 the two calendars also put the leap month in different places, so for part of those years the dates are a whole month apart. The dates in our two tables come out the same in both. If your family keeps a Chinese lunar birthday, check yours against a Chinese calendar too.",
      },
      { kind: "link", to: "lunar", text: "Convert a lunar birthday to the solar date" },
      { kind: "link", to: "date_tool:manse", text: "Enter the solar date and see your Four Pillars" },
      {
        kind: "sources",
        items: [
          {
            text: "Wikipedia, Korean calendar",
            href: "https://en.wikipedia.org/wiki/Korean_calendar",
          },
          {
            text: "Dartmouth Folklore Archive, Lunar Year Birthdays",
            href: "https://journeys.dartmouth.edu/folklorearchive/lunar-year-birthdays",
          },
          {
            text: "Encyclopedia of Korean Culture on saju (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0025957",
          },
          {
            text: "Encyclopedia of Korean Culture on solar terms (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0049791",
          },
          {
            text: "Encyclopedia of Korean Culture on the lunar calendar (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0059009",
          },
          {
            text: "Busan Family Court decision 2018Beu22, on CaseNote (in Korean)",
            href: "https://casenote.kr/%EB%B6%80%EC%82%B0%EA%B0%80%EC%A0%95%EB%B2%95%EC%9B%90/2018%EB%B8%8C22",
          },
        ],
      },
    ],
  },
  {
    slug: "zodiac-year-cutoff",
    lang: "en",
    title: "Does Chinese zodiac start in February?",
    summary:
      "Chinese New Year or the start of spring? The two dates give some January and February birthdays two different animals. See every affected birthday from 2020 to 2030.",
    shortAnswer:
      "Not always. For most people the animal changes at Chinese New Year, which can fall anywhere from January 21 to February 20. In a Four Pillars chart (BaZi or saju) it changes at the start of spring, around February 4. If you were born between those two dates, you get two different animals.",
    targetQuery: "Does Chinese zodiac start in February",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "Is my birthday one of them?" },
      {
        kind: "paragraph",
        text: "We looked at every year from 1940 through 2030. The earliest Chinese New Year was January 21 and the latest was February 20. The start of spring, called Lichun in Chinese and Ipchun in Korean, always fell on February 3, 4 or 5. So if you were born by January 20, you have the previous year's animal either way. If you were born on February 20 or later, you have that year's animal either way.",
      },
      {
        kind: "paragraph",
        text: "Born in between? Look up both dates for your birth year. Fewer people are caught in the gap than you might think. Leaving out the start-of-spring day itself, it comes to 620 of the 33,238 days in those 91 years. That's about one day in fifty.",
      },
      { kind: "heading", text: "When Chinese New Year comes first" },
      {
        kind: "paragraph",
        text: "New Year has passed but spring hasn't started, so you have the new animal in everyday life and the old one in a Four Pillars chart. Take a made-up birthday, January 28, 1993. Chinese New Year was January 23 that year and the start of spring was February 4. Count from New Year and it's a Rooster. Count from the start of spring and it's a Monkey.",
      },
      { kind: "heading", text: "When the start of spring comes first" },
      {
        kind: "paragraph",
        text: "Now it's the other way around. Picture a baby born on February 5, 2027. The start of spring is February 4 and Chinese New Year is February 6. The family will say the baby is a Horse, and a Four Pillars chart will say Goat.",
      },
      {
        kind: "paragraph",
        text: "New Year came first in 41 of the 91 years and the start of spring in 48. In 1943 and 1992 they fell on the same day.",
      },
      { kind: "heading", text: "Birthdays with two animals, 2020 to 2030" },
      {
        kind: "table",
        caption: "Birthdays that get a different animal each way",
        head: ["Born", "By Chinese New Year", "By start of spring"],
        rows: [
          ["Jan 25 – Feb 3, 2020", "Rat", "Pig"],
          ["Feb 4 – Feb 11, 2021", "Rat", "Ox"],
          ["Feb 1 – Feb 3, 2022", "Tiger", "Ox"],
          ["Jan 22 – Feb 3, 2023", "Rabbit", "Tiger"],
          ["Feb 5 – Feb 9, 2024", "Rabbit", "Dragon"],
          ["Jan 29 – Feb 2, 2025", "Snake", "Dragon"],
          ["Feb 5 – Feb 16, 2026", "Snake", "Horse"],
          ["Feb 5, 2027 only", "Horse", "Goat"],
          ["Jan 26 – Feb 3, 2028", "Monkey", "Goat"],
          ["Feb 4 – Feb 12, 2029", "Monkey", "Rooster"],
          ["Feb 3, 2030 only", "Dog", "Rooster"],
        ],
      },
      {
        kind: "table",
        caption: "Chinese New Year and the start of spring, 2020 to 2030",
        head: ["Year", "Chinese New Year", "Start of spring", "Came first"],
        rows: [
          ["2020", "Jan 25", "Feb 4", "New Year"],
          ["2021", "Feb 12", "Feb 3", "Spring"],
          ["2022", "Feb 1", "Feb 4", "New Year"],
          ["2023", "Jan 22", "Feb 4", "New Year"],
          ["2024", "Feb 10", "Feb 4", "Spring"],
          ["2025", "Jan 29", "Feb 3", "New Year"],
          ["2026", "Feb 17", "Feb 4", "Spring"],
          ["2027", "Feb 6", "Feb 4", "Spring"],
          ["2028", "Jan 26", "Feb 4", "New Year"],
          ["2029", "Feb 13", "Feb 3", "Spring"],
          ["2030", "Feb 3", "Feb 4", "New Year"],
        ],
      },
      {
        kind: "paragraph",
        text: "Both tables use dates in China. If you were born in the US, the start of spring often lands a day earlier than the table says, so check your birth time if you were born on that date or the day before. The first table skips the start-of-spring day, because that day depends on the hour. Start-of-spring times through 2027 come from the Korea Astronomy and Space Science Institute, and we worked out 2028 on ourselves. One warning if your family is Korean. Lunar New Year in Korea falls a day later in 2027 and 2028, on February 7 and January 27, and our zodiac page uses the Korean dates.",
      },
      { kind: "heading", text: "What if I was born right on the start of spring?" },
      {
        kind: "paragraph",
        text: "Then you need your birth time, because spring starts at one moment and not at midnight. In 2025 that moment was 10:10 PM on February 3 in China, which was 9:10 AM in New York. A baby born in New York at 8 AM that day still gets the Dragon in a Four Pillars chart. A baby born at noon gets the Snake. Chinese New Year had passed on January 29, so in everyday life both are Snakes.",
      },
      {
        kind: "paragraph",
        text: "It's easy to memorize February 4 and get caught out. In China the start of spring fell on February 4 in 75 of the 91 years. It was February 5 in 12 years, the last one 1980, and February 3 in 2017, 2021, 2025 and 2029. In the US the same moment often lands on the day before. In New York it comes on February 3 in both 2026 and 2027.",
      },
      { kind: "heading", text: "Which date is the right one?" },
      {
        kind: "paragraph",
        text: "On a public calendar, it's New Year. The Hong Kong Observatory changes the name of the year on Lunar New Year's Day, and says a Chinese government standard from 2017 does the same. Its calendar for 2027 is titled the year of the Goat, and lunar month 1 begins on February 6.",
      },
      {
        kind: "paragraph",
        text: "In fortune telling, it's usually the start of spring. The Observatory says so in the same article. The Encyclopedia of Korean Culture explains saju this way too. If you were born before the start of spring, your year pillar belongs to the old year, even if your family had already celebrated the new one.",
      },
      {
        kind: "paragraph",
        text: "So if your grandmother calls you a Rooster and a BaZi site calls you a Monkey, neither one has it wrong. They started the year on different days.",
      },
      { kind: "heading", text: "So what do I say when someone asks my sign?" },
      {
        kind: "paragraph",
        text: "Say the one you get from Chinese New Year. That's what most people mean. For a Four Pillars chart, go by the start of spring. Yearly horoscopes can use either date, so check which one the writer picked. Crossfate changes your year pillar at the start of spring, and our zodiac page changes the animal at Lunar New Year in Korea.",
      },
      {
        kind: "paragraph",
        text: "There's a shortcut if you know your lunar birthday. The lunar year you were born in is the year of your animal. January 28, 1993 is day 6 of lunar month 1 in 1993, so that's a Rooster. February 5, 2027 is still day 29 of lunar month 12 in 2026, so that's a Horse.",
      },
      { kind: "link", to: "zodiac", text: "Find your animal and the Korean New Year date for your birth year" },
      { kind: "link", to: "lunar", text: "Convert your birthday to the Korean lunar calendar" },
      { kind: "link", to: "date_tool:manse", text: "See the year pillar in your own chart" },
      {
        kind: "sources",
        items: [
          {
            text: "Hong Kong Observatory, What year is it today?",
            href: "https://www.hko.gov.hk/en/education/astronomy-and-time/astronomy/00506-what-year-is-it-today.html",
          },
          {
            text: "Hong Kong Observatory, calendar conversion table for 2027",
            href: "https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt",
          },
          {
            text: "Royal Museums Greenwich, When is Lunar New Year?",
            href: "https://www.rmg.co.uk/stories/topics/when-chinese-new-year",
          },
          {
            text: "Encyclopedia of Korean Culture on saju (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0025957",
          },
          {
            text: "Korea Astronomy and Space Science Institute, calendar data for 2027 (in Korean)",
            href: "https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027",
          },
        ],
      },
    ],
  },
  {
    slug: "five-elements",
    lang: "en",
    title: "What are the five elements in the Chinese zodiac?",
    summary:
      "Find the element of your zodiac year from its last digit, then count the elements in a full birth chart. We also checked how common it is to be missing one.",
    shortAnswer:
      "They are Wood, Fire, Earth, Metal and Water. The last digit of your zodiac year tells you which one is yours. 2027 ends in 7, so it's a Fire Goat year. A full birth chart has eight characters, and each of those carries an element too. Only about 3 charts in 10 have all five, so missing one is normal.",
    targetQuery: "What are the five elements in the Chinese zodiac",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "Which element am I?" },
      {
        kind: "paragraph",
        text: "For your zodiac year, look at the last digit. 2026 ends in 6, so it's a Fire Horse year, and 2027 is a Fire Goat year. 2024 was a Wood Dragon. If you were born in January or early February, the new year may not have started yet. In that case use the year before.",
      },
      {
        kind: "table",
        caption: "The five elements by year and by character",
        head: ["Element", "Year ends in", "Top character", "Bottom character"],
        rows: [
          ["Wood", "4, 5", "Gap, Eul", "in, myo"],
          ["Fire", "6, 7", "Byeong, Jeong", "sa, o"],
          ["Earth", "8, 9", "Mu, Gi", "chuk, jin, mi, sul"],
          ["Metal", "0, 1", "Gyeong, Sin", "sin, yu"],
          ["Water", "2, 3", "Im, Gye", "ja, hae"],
        ],
      },
      {
        kind: "paragraph",
        text: "The year is only the start. A Four Pillars chart, called BaZi in Chinese and saju in Korean, writes your birth year, month, day and hour as two characters each. The last two columns show the element of every character, with the Korean names our calculator uses. Sin is in the table twice because two different characters share that sound. Both are Metal, so your count comes out right either way.",
      },
      { kind: "link", to: "date_tool:manse", text: "See your own eight characters" },
      { kind: "heading", text: "How do I count the elements in a chart?" },
      {
        kind: "paragraph",
        text: "We made up a person born in Seoul on November 23, 1994 at 6:10 PM. The year and month pillars change at the moment a solar term begins. For the day and hour pillars we took 32 minutes off the clock, because the sun reaches Seoul that much later than the line Korean time is set by.",
      },
      {
        kind: "table",
        caption: "Eight characters turned into elements",
        head: ["Pillar", "Characters", "Top", "Bottom"],
        rows: [
          ["Year", "Gap-sul", "Gap is Wood", "sul is Earth"],
          ["Month", "Eul-hae", "Eul is Wood", "hae is Water"],
          ["Day", "Gye-chuk", "Gye is Water", "chuk is Earth"],
          ["Hour", "Sin-yu", "Sin is Metal", "yu is Metal"],
        ],
      },
      {
        kind: "paragraph",
        text: "That's two Wood, two Earth, two Metal and two Water, with no Fire at all. If this person didn't know their birth time, the hour pillar would drop out and Metal would go to 0 as well. So if your own count shows several gaps and you left the time blank, that may be the reason.",
      },
      { kind: "heading", text: "Is it bad to be missing an element?" },
      {
        kind: "paragraph",
        text: "It's very common. We imagined one person born in Seoul every two hours, starting at 12 AM, from January 1, 1960 through December 31, 2019. That's 262,980 people with eight characters each. For people who don't know their birth time, we took one per day, 21,915 in all, and counted six characters.",
      },
      {
        kind: "table",
        caption: "How many of the five elements does a chart have?",
        head: ["Elements in the chart", "With a birth time", "Without one"],
        rows: [
          ["All five", "30.5%", "10.9%"],
          ["Four", "52.4%", "49.0%"],
          ["Three", "16.2%", "35.7%"],
          ["Two or fewer", "0.8%", "4.5%"],
        ],
      },
      {
        kind: "paragraph",
        text: "Even with a birth time, 7 people in 10 are missing at least one. Earth is the hardest to miss. Only 7.7% of charts have none, compared with about 20% for each of the other four. That's because 4 of the 12 bottom characters are Earth.",
      },
      {
        kind: "paragraph",
        text: "There is a tradition of favoring charts where the elements are evenly mixed. The Encyclopedia of Korean Culture describes it, and in its worked example three or more of one element is too much and none is too little. We held all 262,980 charts to that standard. Only 12.0% had neither problem. When nearly nine people in ten lean one way or another, one missing element can't say much about who you are or what's ahead.",
      },
      { kind: "heading", text: "Why does another site give me a different count?" },
      {
        kind: "paragraph",
        text: "It may be counting hidden stems. Each bottom character is said to hold two or three top characters inside it. In our example, sul holds Sin, Jeong and Mu. Jeong is Fire, so the missing Fire turns up after all. The four pillars hide eleven characters in total. Add them to the eight you can see and Metal comes out on top with six.",
      },
      {
        kind: "paragraph",
        text: "Crossfate counts only the eight visible characters, one point each. Our Saju Calculator lists the hidden stems in the chart but leaves them out of the count. If you add them, the share of people with all five elements jumps from 30.5% to 81.5%. So when two sites disagree, check this first.",
      },
      { kind: "heading", text: "How do the five elements affect each other?" },
      {
        kind: "paragraph",
        text: "There are two cycles. In the feeding cycle, Wood feeds Fire, Fire makes Earth, Earth bears Metal, Metal gives Water, and Water feeds Wood again. In Korean this is called sangsaeng.",
      },
      {
        kind: "paragraph",
        text: "The controlling cycle skips one step each time. Wood holds Earth, Earth holds Water, Water holds Fire, Fire holds Metal, and Metal holds Wood. In Korean this is sanggeuk. The Encyclopedia of Korean Folk Culture explains it as keeping something from moving as it pleases. That's closer to holding someone back than to a fight.",
      },
      {
        kind: "paragraph",
        text: "In some Korean families you can see the feeding cycle in people's names. Relatives of the same generation share one character, and each generation's character carries the next element. A grandfather has Metal in his name, his son has Water, and his grandchild has Wood. After five generations it comes back to the start.",
      },
      { kind: "heading", text: "What do I look at after the count?" },
      {
        kind: "paragraph",
        text: "Find the character that stands for you. It's the top character of your birth day, called the Day Master. In our example it's Gye, which is Water. Now read the others by how they treat Gye. The two Metal characters feed it, the two Wood characters are fed by it, and the two Earth characters hold it back. For someone whose Day Master is Wood, the same two Metal characters would be the ones holding them back.",
      },
      { kind: "link", to: "guide:day-master", text: "Find your Day Master and see all ten" },
      {
        kind: "sources",
        items: [
          {
            text: "Wikipedia, Wuxing (Chinese philosophy)",
            href: "https://en.wikipedia.org/wiki/Wuxing_(Chinese_philosophy)",
          },
          {
            text: "Encyclopedia of Korean Folk Culture on yin, yang and the five elements (in Korean)",
            href: "https://folkency.nfm.go.kr/topic/detail/346",
          },
          {
            text: "Encyclopedia of Korean Culture on saju (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0025957",
          },
          {
            text: "Encyclopedia of Korean Culture on names (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0044126",
          },
          {
            text: "Wikipedia on hidden stems (in Korean)",
            href: "https://ko.wikipedia.org/wiki/%EC%A7%80%EC%9E%A5%EA%B0%84",
          },
          { text: "The percentages are Crossfate's own count, run on December 28, 2026 with the same math as our Saju Calculator." },
        ],
      },
    ],
  },
  {
    slug: "day-master",
    lang: "en",
    title: "What is my day master?",
    summary:
      "How to find your Day Master in a saju or BaZi chart, what the ten Day Masters are, and how two people who share one can still have very different charts.",
    shortAnswer:
      "Your Day Master is the top character of the day you were born. In a Four Pillars chart (saju or BaZi) it stands for you, and the other seven characters are read by how they relate to it. You can find it from your birth date, even without a birth time.",
    targetQuery: "What is my day master",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "How do I find my Day Master?" },
      {
        kind: "paragraph",
        text: "Make a chart with your birth date and look for the column marked “Day.” It has two characters, one above the other. The top one, called the stem, is your Day Master. In our calculator it's in the row marked “Stem.” If the chart is written out in a line, as in “Gap-jin day,” it's the first half.",
      },
      {
        kind: "paragraph",
        text: "Here's a made-up example. Someone was born in Seoul on March 24, 1993 at 9:40 AM. The four pillars are a Gye-yu year, an Eul-myo month, a Gap-jin day and a Gi-sa hour. The day is Gap-jin, so the Day Master is Gap. We changed the year and month at the moment a solar term begins. The sun in Seoul runs about 32 minutes behind the clock, so for the day and hour we used about 9:08.",
      },
      { kind: "link", to: "date_tool:manse", text: "Find your Day Master in the Saju Calculator" },
      { kind: "heading", text: "Is it the same as my zodiac animal?" },
      {
        kind: "table",
        caption: "Four names that get mixed up, for someone born March 24, 1993",
        head: ["Name", "Which character", "Example", "Comes back"],
        rows: [
          ["Day Master", "Top of the day", "Gap", "Every 10 days"],
          ["Day branch", "Bottom of the day", "jin", "Every 12 days"],
          ["Day pillar", "Both together", "Gap-jin", "Every 60 days"],
          ["Zodiac animal", "Bottom of the year", "yu (Rooster)", "Every 12 years"],
        ],
      },
      {
        kind: "paragraph",
        text: "No. Your animal comes from the year you were born, and your Day Master comes from the day. Put a room full of Roosters together and they share one animal but split into ten Day Masters.",
      },
      {
        kind: "paragraph",
        text: "In March 1993, Gap came up on the 4th, the 14th and the 24th. What about a little brother with the same birthday, one year younger? March 24, 1994 is a Gi-yu day, so his Day Master is Gi. Take tens out of 365 days and 5 are left over, so the character moves on five places. If a February 29 falls in between, it moves six.",
      },
      { kind: "heading", text: "What are the ten Day Masters?" },
      {
        kind: "paragraph",
        text: "Each of the five elements comes in a yang and a yin version, which makes ten. The Di Tian Sui, an old Chinese book on the Four Pillars, gives each one a short picture. We picked one detail from each and put it in plain words. Our Saju Calculator uses the Korean names. The names in parentheses are the Chinese ones you'll see on BaZi sites.",
      },
      {
        kind: "table",
        caption: "The ten Day Masters",
        head: ["Day Master", "Element", "Yin or yang", "In the Di Tian Sui"],
        rows: [
          ["Gap (Jia)", "Wood", "Yang", "A tree that reaches the sky"],
          ["Eul (Yi)", "Wood", "Yin", "Soft wood, but not weak"],
          ["Byeong (Bing)", "Fire", "Yang", "Fire unafraid of frost and snow"],
          ["Jeong (Ding)", "Fire", "Yin", "Gentle fire, bright inside"],
          ["Mu (Wu)", "Earth", "Yang", "Solid, heavy earth"],
          ["Gi (Ji)", "Earth", "Yin", "Low, damp earth"],
          ["Gyeong (Geng)", "Metal", "Yang", "Hard, strong metal"],
          ["Sin (Xin)", "Metal", "Yin", "Warm, clear metal"],
          ["Im (Ren)", "Water", "Yang", "Big water that never stops"],
          ["Gye (Gui)", "Water", "Yin", "Delicate water that travels far"],
        ],
      },
      {
        kind: "paragraph",
        text: "Gyeong and Sin are both Metal, but one is hard and the other is clear. The pictures help you get a feel for the characters. They aren't a personality test. One day in every ten is a Gap day, and everyone born on it has the same Day Master.",
      },
      { kind: "heading", text: "Do people with the same Day Master have similar charts?" },
      {
        kind: "paragraph",
        text: "Not necessarily. We made up a second person, born in Seoul on September 20, 1993 at 9:40 AM. That's 180 days after the first. Day names repeat every 60 days, so this is a Gap-jin day too. The year and hour pillars also match. Only the month pillar is different.",
      },
      {
        kind: "table",
        caption: "Two people with a Gap Day Master",
        head: ["Compare", "Born March 24", "Born September 20"],
        rows: [
          ["Day pillar", "Gap-jin", "Gap-jin"],
          ["Month pillar", "Eul-myo", "Sin-yu"],
          ["Elements in the month", "2 Wood", "2 Metal"],
          ["Wood in all eight", "3", "1"],
          ["Metal in all eight", "1", "3"],
          ["What the month is to Gap", "Rob Wealth", "Direct Officer"],
        ],
      },
      {
        kind: "paragraph",
        text: "The Gap born in March has two Wood characters next to it. A character that shares your Day Master's element but has the opposite yin or yang is called Rob Wealth. The Gap born in September has two Metal characters there instead, and Metal controls Wood. A character that controls your Day Master and has the opposite yin or yang is called Direct Officer.",
      },
      {
        kind: "paragraph",
        text: "One pillar is enough to change the reading that much. The Di Tian Sui itself talks about a spring Gap and an autumn Gap separately. So once you have your Day Master, look at your birth month next.",
      },
      { kind: "link", to: "guide:five-elements", text: "Count the five elements in your chart" },
      { kind: "heading", text: "Why the day and not the year?" },
      {
        kind: "paragraph",
        text: "An older method did put the birth year at the center. Reading from the day took hold with a book whose notes are credited to Xu Ziping. He is said to have lived in China about a thousand years ago, and scholars disagree about whether he was a real person. Today the Encyclopedia of Korean Culture also describes saju as reading a chart around the top character of the birth day.",
      },
      { kind: "heading", text: "What if I was born around midnight?" },
      {
        kind: "paragraph",
        text: "When the day changes, so does the Day Master. Say someone was born in Seoul at 12:20 AM on March 25, 1993. We take off 32 minutes and get 11:47 PM on the 24th. The Day Master is Gap, from the 24th, and not Eul, from the 25th. Eul starts at 12:33 AM. If the time is left blank, we go by the calendar date and you get Eul. So if you were born just after midnight, enter both the time and the city.",
      },
      { kind: "link", to: "method", text: "Why calculators disagree about births after 11 PM" },
      {
        kind: "sources",
        items: [
          {
            text: "Wikipedia, Four Pillars of Destiny",
            href: "https://en.wikipedia.org/wiki/Four_Pillars_of_Destiny",
          },
          {
            text: "Encyclopedia of Korean Culture on saju (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0025957",
          },
          {
            text: "Di Tian Sui, chapter on the ten stems, Wikisource (in Chinese)",
            href: "https://zh.wikisource.org/zh-hant/%E6%BB%B4%E5%A4%A9%E9%AB%93",
          },
          {
            text: "Kim Man-tae on an early Four Pillars text and its notes, 2016 (abstract, in Korean)",
            href: "https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002138961",
          },
        ],
      },
    ],
  },
  {
    slug: "rising-sign",
    lang: "en",
    title: "What is a rising sign?",
    summary:
      "What a rising sign is and how it differs from your Sun sign. We timed all twelve signs over New York for one day, so you can estimate your own from the table and see what a 30-minute error does.",
    shortAnswer:
      "Your rising sign is the zodiac sign that was coming up over the eastern horizon at the moment you were born. All twelve signs rise in the course of a day. So two people with the same birthday can have different rising signs, depending on when and where they were born.",
    targetQuery: "What is a rising sign",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "How is it different from my Sun sign?" },
      {
        kind: "paragraph",
        text: "When someone asks for your sign, they mean your Sun sign. It's where the Sun was on your birthday, so the date is nearly always enough. The rising sign needs your birth time and your birthplace too. It's also called the ascendant.",
      },
      {
        kind: "paragraph",
        text: "Take two made-up people born in New York on August 10, 1996, one at 6 AM and one at 8:30 PM. Both have the Sun in Leo. The morning baby has Leo rising and the evening baby has Pisces rising. Astrologers read the Sun sign as the core of your personality and the rising sign as the side other people meet first. So they would say these two are alike inside but make a different first impression.",
      },
      { kind: "link", to: "system:western", text: "How the Sun, Moon and rising sign are read together" },
      { kind: "heading", text: "How often does the rising sign change?" },
      {
        kind: "paragraph",
        text: "About every two hours, but not evenly. We worked out the sky over New York minute by minute for that same day. The times are what a clock on the wall showed, with daylight saving time on.",
      },
      {
        kind: "table",
        caption: "Rising signs in New York on August 10, 1996",
        head: ["Rising sign", "Starts at", "Lasts"],
        rows: [
          ["Gemini", "12:18 AM", "1 hr 55 min"],
          ["Cancer", "2:13 AM", "2 hr 22 min"],
          ["Leo", "4:35 AM", "2 hr 33 min"],
          ["Virgo", "7:08 AM", "2 hr 31 min"],
          ["Libra", "9:39 AM", "2 hr 32 min"],
          ["Scorpio", "12:11 PM", "2 hr 32 min"],
          ["Sagittarius", "2:43 PM", "2 hr 23 min"],
          ["Capricorn", "5:06 PM", "1 hr 54 min"],
          ["Aquarius", "7:00 PM", "1 hr 26 min"],
          ["Pisces", "8:26 PM", "1 hr 11 min"],
          ["Aries", "9:37 PM", "1 hr 12 min"],
          ["Taurus", "10:49 PM", "1 hr 26 min"],
        ],
      },
      {
        kind: "paragraph",
        text: "For the first 18 minutes after midnight it was still Taurus, left over from the night before. Leo stayed for 2 hours and 33 minutes, and Pisces was gone in 1 hour and 11. The Earth's axis is tilted, so some signs come up faster than others. If births were spread evenly around the clock, New York would have about twice as many people with Scorpio rising as with Aries rising.",
      },
      { kind: "heading", text: "Can I estimate my rising sign from this table?" },
      {
        kind: "paragraph",
        text: "Yes, if you were born in or near New York. The stars rise about 4 minutes earlier each day, so you shift your birth time by the number of days between your birthday and August 10. The year doesn't matter. The table runs on daylight saving time. If you were born when clocks were on standard time, which in the US means the colder months, add one hour first.",
      },
      {
        kind: "paragraph",
        text: "Say you were born at 7 AM on October 9. That's 60 days after August 10, and 60 × 4 is 240 minutes, or 4 hours. Add that to 7 AM and you get 11 AM, which is Libra in the table. If your birthday comes before August 10, subtract the minutes instead. If you run past midnight, keep going around the clock.",
      },
      {
        kind: "paragraph",
        text: "We tried this for New York at every hour of every day from 1970 through 2009. It gave the same sign as Crossfate's own calculation about 94 times in 100. With local clock times it also worked more than 9 times in 10 for Philadelphia, Chicago and Denver, which sit about as far north. In Miami it was right only about 3 times in 4, so for a city much farther north or south, use a calculator.",
      },
      {
        kind: "paragraph",
        text: "There's an even quicker clue that works anywhere. At sunrise the Sun is on the eastern horizon, so people born around then often have the same rising sign and Sun sign. Around sunset it's the sign directly opposite, six signs away. On August 10 in New York, the Sun reached the eastern horizon at about 6:06 AM and the western one at about 7:56 PM. The rising signs at those times were Leo and Aquarius.",
      },
      { kind: "heading", text: "What if my birth time is off by 30 minutes?" },
      {
        kind: "paragraph",
        text: "We worked out every minute of 1996 for New York. A time that's 30 minutes off gave a different rising sign 1 time in 4. An hour off, it was 1 time in 2. If you were born in the middle of a sign's stretch, 30 minutes won't matter. If you were born close to a change, read the sign on the other side as well.",
      },
      {
        kind: "paragraph",
        text: "We haven't measured how many minutes our rising signs differ from other astronomical data. If you were born within a few minutes of a change, yours could be the sign next door. If you don't know your birth time, we leave the rising sign out of your result.",
      },
      { kind: "link", to: "guide:birth-time-unknown", text: "What you can still read without a birth time" },
      { kind: "heading", text: "Does the city I was born in matter?" },
      {
        kind: "paragraph",
        text: "Yes, because each city's eastern horizon faces a different part of the sky. We took one moment, 9:35 AM in New York, and worked out the rising sign in seven cities. The times include daylight saving where it was on.",
      },
      {
        kind: "table",
        caption: "One moment in seven cities, August 10, 1996",
        head: ["City", "Local time", "Rising sign"],
        rows: [
          ["New York", "9:35 AM", "Virgo"],
          ["Boston", "9:35 AM", "Libra"],
          ["Chicago", "8:35 AM", "Virgo"],
          ["Los Angeles", "6:35 AM", "Leo"],
          ["London", "2:35 PM", "Scorpio"],
          ["Seoul", "10:35 PM", "Taurus"],
          ["Sydney", "11:35 PM", "Taurus"],
        ],
      },
      {
        kind: "paragraph",
        text: "New York and Boston are on the same clock and still get different answers. Libra started rising in Boston 11 minutes before it did in New York. Over all of 1996, the two cities had different rising signs about 10 minutes in every 100. South of the equator, the quick signs and the slow signs trade places. In Sydney that day, Aries took 2 hours and 22 minutes and Virgo took 1 hour and 20.",
      },
      { kind: "heading", text: "Is it the constellation I'd see in the sky?" },
      {
        kind: "paragraph",
        text: "It has the same name but a different place. Astrology splits the Sun's yearly path into twelve equal boxes of 30 degrees each, starting from where the Sun is at the March equinox. That starting point drifts against the stars by about 1.4 degrees a century, so the boxes and the constellations no longer line up. If a stargazing app shows you the eastern sky at your birth time, it may give a different name from your rising sign.",
      },
      {
        kind: "sources",
        items: [
          {
            text: "Wikipedia, Ascendant",
            href: "https://en.wikipedia.org/wiki/Ascendant",
          },
          {
            text: "Wikipedia, Zodiac",
            href: "https://en.wikipedia.org/wiki/Zodiac",
          },
          {
            text: "IAU Office of Astronomy for Education, glossary entry on the day",
            href: "https://www.astro4edu.org/resources/glossary/term/490/",
          },
        ],
      },
    ],
  },
  {
    slug: "life-path-number",
    lang: "en",
    title: "How to calculate life path number",
    summary:
      "Add up your birth date, step by step, and know when to stop at 11, 22 or 33. Includes birthdays where two common methods disagree, and how rare each number is over 60 years of birthdays.",
    shortAnswer:
      "Add up all the digits of your full birth date. If the total has more than one digit, add those digits too, and keep going until one digit is left. If you hit 11, 22 or 33 on the way, stop there.",
    targetQuery: "How to calculate life path number",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "How do I work it out?" },
      {
        kind: "paragraph",
        text: "Let's use a made-up birthday, February 13, 1987. Take it apart digit by digit and add: 2+1+3+1+9+8+7 makes 31. That has two digits, so add again: 3+1 makes 4. The life path number is 4. You don't need a birth time or a birthplace.",
      },
      {
        kind: "paragraph",
        text: "Now try July 24, 1996. 7+2+4+1+9+9+6 makes 38, and 3+8 makes 11. It's tempting to do 1+1, but stop here. 11, 22 and 33 are called master numbers, and they aren't reduced to one digit. So this life path number is 11. Some books only count 11 and 22 as master numbers. Crossfate uses all three.",
      },
      { kind: "heading", text: "Why did another site give me a different number?" },
      {
        kind: "paragraph",
        text: "There are two common ways to add, and reference books describe both. One adds every digit in a single go. The other reduces the month, the day and the year separately, then adds the three results. If one of those comes out as 11 or 22, it stays as it is. Crossfate adds every digit in one go.",
      },
      {
        kind: "table",
        caption: "Four made-up birthdays, added both ways",
        head: ["Birthday", "All digits at once", "Month + day + year"],
        rows: [
          ["February 13, 1987", "31 → 4", "2+4+7=13 → 4"],
          ["July 24, 1996", "38 → 11", "7+6+7=20 → 2"],
          ["April 29, 1996", "40 → 4", "4+11+7=22"],
          ["July 2, 1995", "33", "7+2+6=15 → 6"],
        ],
      },
      {
        kind: "paragraph",
        text: "The method will never turn a 1 into a 5. The only pairs that swap are 2 and 11, 4 and 22, and 6 and 33. Since 1+1 is 2, 2+2 is 4 and 3+3 is 6, the only question is whether you stopped at a master number. We checked every date from 1950 through 2009, and about 14 days in 100 give two answers.",
      },
      {
        kind: "paragraph",
        text: "We couldn't find anything that settles which way is right. If you're comparing numbers with friends or family, just make sure everyone uses the same one. And if you end up with two numbers, read them both.",
      },
      { kind: "heading", text: "How rare is my number?" },
      {
        kind: "paragraph",
        text: "We worked out the life path number for all 21,915 days from January 1, 1950 through December 31, 2009, adding every digit in one go. The middle column is how Crossfate sums up each number.",
      },
      {
        kind: "table",
        caption: "Life path numbers for birthdays from 1950 to 2009",
        head: ["Number", "The one who…", "Days"],
        rows: [
          ["1", "steps up first", "2,434 (11.1%)"],
          ["2", "connects people", "327 (1.5%)"],
          ["3", "lives for words and fun", "2,437 (11.1%)"],
          ["4", "builds things up brick by brick", "1,992 (9.1%)"],
          ["5", "can't stand being tied down", "2,437 (11.1%)"],
          ["6", "takes on responsibility", "1,134 (5.2%)"],
          ["7", "digs deep alone", "2,433 (11.1%)"],
          ["8", "wants to run the show", "2,431 (11.1%)"],
          ["9", "sees the big picture and lets go", "2,433 (11.1%)"],
          ["11", "senses things first", "2,110 (9.6%)"],
          ["22", "turns big ideas into real things", "446 (2.0%)"],
          ["33", "spends themselves on others", "1,301 (5.9%)"],
        ],
      },
      {
        kind: "paragraph",
        text: "1, 3, 5, 7, 8 and 9 come up evenly, about one day in nine. The rarest isn't a master number. It's 2, because most dates that would reach 2 stop at 11 first. And whether 33 is rare depends on how you add. All digits at once gives 1,301 days. Month, day and year separately gives only 191.",
      },
      { kind: "heading", text: "Are there years when a number never comes up?" },
      {
        kind: "paragraph",
        text: "Yes. If you were born between October 11, 1980 and July 28, 2000, adding every digit at once can't give you a 2. The digits would have to total 2 or 20. Through 1999 no total was below 21, and from January 1 to July 28, 2000 none got as high as 20. If you were born in those years and got a 2, you probably took an 11 one step too far, or added the month, day and year separately.",
      },
      {
        kind: "paragraph",
        text: "33 has a gap too. The last birthday to give it was December 20, 1999, and the next is September 29, 2029. If a child born in the 2000s was told they're a 33, that answer probably came from adding the month, day and year separately.",
      },
      { kind: "heading", text: "What should I check before I add?" },
      {
        kind: "paragraph",
        text: "Use all four digits of the year. If you shorten 1987 to 87, the total drops to 21 and the answer changes from 4 to 3. Zeros don't matter, so February can be 2 or 02. The order doesn't matter either, so month first or day first gives the same total.",
      },
      {
        kind: "paragraph",
        text: "If your family keeps a lunar birthday, decide which date to add. Crossfate uses the solar date. Lunar month 7, day 24 of 1996 is September 6 on the solar calendar. Add the lunar numbers as they are and you get 11. Convert first and you get 4.",
      },
      { kind: "link", to: "lunar", text: "Convert a Korean lunar birthday to a solar date" },
      { kind: "heading", text: "What are the birthday number and the personal year?" },
      {
        kind: "paragraph",
        text: "The birthday number reduces only the day of the month. Born on the 13th, that's 1+3, so 4. The personal year swaps your birth year for the current year. This is the one number where Crossfate reduces the month, day and year separately. For someone born on February 13, 1987, the year 2027 is 2+4+11=17, and 1+7 makes 8. The 11 is a master number that turned up while reducing 2027, so we left it alone.",
      },
      { kind: "link", to: "system:numerology", text: "What numerology can and can't tell you" },
      {
        kind: "sources",
        items: [
          {
            text: "Encyclopedia.com, Numerology (articles from the Gale Encyclopedia of the Unusual and Unexplained and the Encyclopedia of Occultism and Parapsychology)",
            href: "https://www.encyclopedia.com/philosophy-and-religion/other-religious-beliefs-and-general-terms/miscellaneous-religion/numerology",
          },
        ],
      },
    ],
  },
  {
    slug: "compatibility",
    lang: "en",
    title: "What is saju compatibility?",
    summary:
      "We put two made-up birth charts side by side and read them the traditional Korean way: day pillars, five elements, then zodiac animals. With counts of how common a bad match is.",
    shortAnswer:
      "Saju compatibility, or gunghap in Korean, sets two people's birth charts side by side and compares them. Readers look at the two characters of each birth day, the five elements and the zodiac animals. One couple can easily get a good match and a bad match at the same time.",
    targetQuery: "What is saju compatibility",
    datePublished: "2026-10-28",
    dateModified: "2026-12-28",
    body: [
      { kind: "heading", text: "What goes into a saju compatibility reading?" },
      {
        kind: "paragraph",
        text: "Saju is the Korean Four Pillars, known as BaZi in Chinese. It writes your birth year, month, day and hour as two characters each. We made up two people to compare. Robin was born on August 18, 1990 at 11:50 AM, and Jamie on August 2, 1994 at 7:50 PM, both in Seoul. Here are their charts.",
      },
      {
        kind: "table",
        caption: "Robin's and Jamie's Four Pillars",
        head: ["Pillar", "Robin", "Jamie"],
        rows: [
          ["Year", "Gyeong-o", "Gap-sul"],
          ["Month", "Gap-sin", "Sin-mi"],
          ["Day", "Eul-myo", "Gyeong-sin"],
          ["Hour", "Im-o", "Byeong-sul"],
        ],
      },
      {
        kind: "paragraph",
        text: "The year and month change at the moment a solar term begins. For the birth times we followed the sun over Seoul, which runs 32 minutes behind the clock. In a match, the row to look at first is the third one, the day.",
      },
      { kind: "link", to: "date_tool:manse", text: "Find your own Four Pillars" },
      { kind: "heading", text: "Step 1: Compare the top characters of the day" },
      {
        kind: "paragraph",
        text: "The top character of your birth day is your Day Master, the one that stands for you. Robin is Eul and Jamie is Gyeong. Eul is Wood and Gyeong is Metal, and Metal controls Wood. That sounds bad for Robin. But Eul and Gyeong are also one of the traditional pairs, called hap, a joining.",
      },
      {
        kind: "paragraph",
        text: "That isn't a fluke. Match the ten top characters with each other and you get 100 combinations. In 20 of them both have the same element. In 40 one feeds the other, and in 40 one controls the other. The joining pairs account for 10, and every one of them falls in the controlling group. So “one controls the other” doesn't have to mean a bad match.",
      },
      { kind: "link", to: "guide:five-elements", text: "How the elements feed and control each other" },
      { kind: "heading", text: "Step 2: Look for ties between the bottom characters" },
      {
        kind: "paragraph",
        text: "The bottom character of the day is read as the seat of your spouse. Robin has myo, the Rabbit, and Jamie has sin, the Monkey. Those two are a wonjin, a pair said to be wary of each other. So the top characters are a couple and the bottom ones keep their guard up.",
      },
      {
        kind: "paragraph",
        text: "You can look up your own in the table. The first row is for top characters and the rest are for bottom ones. Each bottom character has an animal, in this order: ja Rat, chuk Ox, in Tiger, myo Rabbit, jin Dragon, sa Snake, o Horse, mi Goat, sin Monkey, yu Rooster, sul Dog, hae Pig. If your pair isn't listed, none of these five names applies.",
      },
      {
        kind: "table",
        caption: "Which characters make a tie",
        head: ["Tie", "Characters", "How common"],
        rows: [
          ["Hap (joining, top)", "Gap–Gi, Eul–Gyeong, Byeong–Sin, Jeong–Im, Mu–Gye", "1 pair in 10"],
          ["Yukhap (pair)", "Rat–Ox, Tiger–Pig, Rabbit–Dog, Dragon–Rooster, Snake–Monkey, Horse–Goat", "1 pair in 12"],
          ["Samhap (trio)", "Any two of Monkey–Rat–Dragon, Snake–Rooster–Ox, Tiger–Horse–Dog, Pig–Rabbit–Goat", "1 pair in 6"],
          ["Chung (face to face)", "Rat–Horse, Ox–Goat, Tiger–Monkey, Rabbit–Rooster, Dragon–Dog, Snake–Pig", "1 pair in 12"],
          ["Wonjin (wary)", "Rat–Goat, Ox–Horse, Tiger–Rooster, Rabbit–Monkey, Dragon–Pig, Snake–Dog", "1 pair in 12"],
        ],
      },
      {
        kind: "paragraph",
        text: "To see how common each one is, we matched all sixty possible day pillars with each other, 3,600 pairs in all. From the day alone, one pair in twelve gets told they're a wonjin.",
      },
      { kind: "heading", text: "Step 3: See if you fill each other's gaps" },
      {
        kind: "paragraph",
        text: "Now turn all eight characters into the five elements and count them. We didn't count the stems hidden inside the bottom characters.",
      },
      {
        kind: "table",
        caption: "Robin's and Jamie's five elements",
        head: ["Element", "Robin", "Jamie", "Together"],
        rows: [
          ["Wood", "3", "1", "4"],
          ["Fire", "2", "1", "3"],
          ["Earth", "0", "3", "3"],
          ["Metal", "2", "3", "5"],
          ["Water", "1", "0", "1"],
        ],
      },
      {
        kind: "paragraph",
        text: "Robin has no Earth and Jamie has no Water. Jamie fills Robin's gap, and Robin fills Jamie's. A couple like this is likely to hear that they were made for each other.",
      },
      {
        kind: "paragraph",
        text: "So we checked how special that is. We set up a chart for every two hours of every day from 1990 through 2009 and paired them at random. In 85 pairs out of 100, the two together had all five elements. Pairs like Robin and Jamie, where each has a gap and the other fills it, came to 31 in 100.",
      },
      { kind: "heading", text: "Step 4: Compare the zodiac animals" },
      {
        kind: "paragraph",
        text: "Robin is a Horse and Jamie is a Dog. Tiger, Horse and Dog make a samhap trio, and these two fill two of its seats, so they're usually said to be on the same side. By birth day they're wary of each other, and by birth year they're a team. That's how a mother can look at the animals and approve while a saju reader shakes their head.",
      },
      {
        kind: "paragraph",
        text: "If either of you was born between late January and mid-February, check the animal first. It can change depending on whether you count from Lunar New Year or from the start of spring.",
      },
      { kind: "link", to: "zodiac_match_index", text: "Pick two animals and see how they get along" },
      { kind: "link", to: "guide:zodiac-year-cutoff", text: "Which animal are you if you were born in January or February?" },
      { kind: "heading", text: "We got a bad match. Should we break up?" },
      {
        kind: "paragraph",
        text: "No. Suppose all twelve bottom characters are equally likely, and look at both the day and the year. 31 pairs in 100 have a chung or a wonjin in at least one of the two. Add the three smaller bad ties, hyeong, pa and hae, and it's 59, more than half of all couples. And 20 pairs in 100 have a good tie and a bad one together.",
      },
      {
        kind: "paragraph",
        text: "These names come from two birthdays and nothing else. They don't know who texts first after a fight, or who drives out to the airport at midnight to pick the other one up. Go by things like that.",
      },
      { kind: "heading", text: "What if we don't know one birth time?" },
      {
        kind: "paragraph",
        text: "You can still compare the top and bottom characters of the day, and the animals. Only the hour pillar drops out. Without a birth time Jamie loses Byeong and sul. The one Fire disappears, and Earth goes from three to two. So if someone with no birth time shows no Fire, you can't tell whether they really have none.",
      },
      {
        kind: "paragraph",
        text: "If someone was born around midnight, check the day pillar as well. Say Jamie was born at 12:10 AM on August 2. By the sun over Seoul it's still the night of August 1, so the day becomes Gi-mi. The joining and the wonjin with Robin both disappear, and the bottom characters turn into two of a trio.",
      },
      { kind: "heading", text: "What are “outer” and “inner” gunghap?" },
      {
        kind: "paragraph",
        text: "They're Korean terms, geot-gunghap and sok-gunghap. For Robin and Jamie, matching the Horse with the Dog is the outer one, and counting Wood, Fire, Earth, Metal and Water is the inner one. That's how the Encyclopedia of Korean Culture divides them. Some people use the words differently, so ask what they looked at. The custom isn't only Korean. In a traditional Chinese wedding, the groom's family also asked for the bride's birth details and had a fortune teller look at them.",
      },
      { kind: "heading", text: "Can I get a compatibility score?" },
      {
        kind: "paragraph",
        text: "Yes, but every site has its own formula. Ours compares five habits, like how much you text and how you spend money. The ties in this guide don't count toward it.",
      },
      { kind: "link", to: "pair_match", text: "Enter two birthdays and see your score" },
      {
        kind: "sources",
        items: [
          {
            text: "Wikipedia, Three Letters and Six Etiquettes (Chinese wedding customs)",
            href: "https://en.wikipedia.org/wiki/Three_Letters_and_Six_Etiquettes",
          },
          {
            text: "Encyclopedia of Korean Culture on matching couples (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0006817",
          },
          {
            text: "Encyclopedia of Korean Culture on saju (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0025957",
          },
          {
            text: "Encyclopedia of Korean Culture on wonjin (in Korean)",
            href: "https://encykorea.aks.ac.kr/Article/E0023750",
          },
          {
            text: "Encyclopedia of Korean Folk Culture on yin, yang and the five elements (in Korean)",
            href: "https://folkency.nfm.go.kr/topic/detail/346",
          },
          {
            text: "Sanming Tonghui, volume 2, Wikisource (in Chinese)",
            href: "https://zh.wikisource.org/wiki/%E4%B8%89%E5%91%BD%E9%80%9A%E6%9C%83_%28%E5%9B%9B%E5%BA%AB%E5%85%A8%E6%9B%B8%E6%9C%AC%29/%E5%8D%B702",
          },
          {
            text: "Nam Gi-dong and Kim Man-tae on couples' charts and divorce in Korea, 2018 (abstract, in Korean)",
            href: "https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART002338687",
          },
        ],
      },
    ],
  },
];
