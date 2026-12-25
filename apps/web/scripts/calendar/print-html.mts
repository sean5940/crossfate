/** 인쇄본의 HTML 이다. 한 장짜리(A4 세로)와 달마다 한 장짜리(A4 가로 열두 장)를 만든다. `files.mts` 가 Chromium 으로 PDF 를 뽑는다. */
import { dateWords, standalone } from "@/components/date-tools/messages";
import { calendarCopy, type CalendarCopy } from "@/content/calendar";
import { dateToolCopy, type DateCopy } from "@/content/date-tools";
import { LOCALE_SETTINGS, type AppLocale } from "@/i18n/config";
import { MONTH_FIGURES, type FigureTone } from "@/lib/calendar/figures";
import type { CalendarSheet } from "@/lib/calendar/paths";
import { KR_TOKENS, type KrColorToken } from "@/lib/design/kr-tokens";
import { CALENDAR_MONTHS, CALENDAR_YEAR, weeksOf, type CalendarDay, type CalendarMonth } from "@/server/calendar/year-calendar";

const COLOR = KR_TOKENS.light;

const FIGURE_COLOR: Readonly<Record<FigureTone, KrColorToken>> = {
  red: "kr-hongwha",
  blue: "kr-jjok",
  sky: "kr-yeonjjok",
  gold: "kr-chija",
  green: "kr-ssuk",
  paper: "kr-saemosi",
};

/** 제목 글꼴과 본문 글꼴이다. 모두 Google Fonts 의 SIL OFL 1.1 글꼴이고 PDF 에는 쓰인 글자만 실린다. */
const FONTS: Readonly<Record<AppLocale, readonly [serif: string, sans: string]>> = {
  ko: ["Hahmlet", "Gothic A1"],
  en: ["Hahmlet", "Gothic A1"],
  ja: ["Noto Serif JP", "Noto Sans JP"],
  "zh-hant": ["Noto Serif TC", "Noto Sans TC"],
  th: ["Noto Serif Thai", "Noto Sans Thai"],
  vi: ["Hahmlet", "Noto Sans"],
};

/** 달마다 다른 조각보 띠다. 잉크를 아끼려고 가늘게 둔다. 앞의 수는 조각의 너비다. */
const PATCHES: readonly KrColorToken[] = ["kr-chija", "kr-yeonjjok", "kr-yeonssuk", "kr-hongwha", "kr-yeonchija", "kr-jjok", "kr-chija-mid", "kr-ssuk"];
const WIDTHS = [5, 2, 3, 1, 4, 2, 6, 1, 3];

/** 달마다 한 장짜리에서 주를 놓는 자리의 높이(mm)다. 주가 다섯이면 칸이 그만큼 높다. */
const ROWS_HEIGHT = 146;

const escape = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

function band(seed: number): string {
  const pieces = WIDTHS.map((_, index) => {
    const width = WIDTHS[(index * 2 + seed) % WIDTHS.length] ?? 1;
    const tone = PATCHES[(index * 3 + seed) % PATCHES.length] ?? "kr-chija";
    return `<i style="flex:${width};background:${COLOR[tone]}"></i>`;
  });
  return `<div class="band">${pieces.join("")}</div>`;
}

function figure(month: number): string {
  const shapes = (MONTH_FIGURES[month - 1] ?? []).map(({ d, fill, turn }) => {
    const rotate = turn ? ` transform="rotate(${turn.join(" ")})"` : "";
    return `<path d="${d}" fill="${fill ? COLOR[FIGURE_COLOR[fill]] : "none"}"${rotate}/>`;
  });
  return `<svg viewBox="0 0 48 48" stroke="${COLOR["kr-ottchil"]}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">${shapes.join("")}</svg>`;
}

function names(copy: CalendarCopy, { holiday, folk, term }: CalendarDay): string[] {
  return [holiday && copy.holidayNames[holiday].name, folk && copy.folkNames[folk].name, term && copy.termNames[term].name].filter((name) => name !== null);
}

/** 연간 한 장의 좁은 목록에 적는 이름이다. 괄호 풀이를 빼고 어느 날의 대체인지는 바로 앞의 공휴일로 안다. */
function shortNames(copy: CalendarCopy, day: CalendarDay): string[] {
  const full = names(copy, day).map((name) => name.replace(/\s*[(（].*$/, ""));
  return day.holiday?.endsWith("_substitute") ? [copy.print.substitute, ...full.slice(1)] : full;
}

const dayClass = ({ weekday, holiday, sonFree }: CalendarDay): string =>
  [holiday ? "holiday" : weekday === 0 ? "sunday" : weekday === 6 ? "saturday" : "", sonFree ? "son" : ""].filter(Boolean).join(" ");

const lunarText = ({ lunar }: CalendarDay): string => `${lunar.month}.${lunar.day}`;

function weekdayRow(date: DateCopy, full: boolean): string {
  const cells = (full ? date.weekdays : date.weekdaysShort).map(
    (name, weekday) => `<th class="${weekday === 0 ? "sunday" : weekday === 6 ? "saturday" : ""}">${escape(standalone(name))}</th>`,
  );
  return `<tr>${cells.join("")}</tr>`;
}

function smallMonth(copy: CalendarCopy, date: DateCopy, { month, days }: CalendarMonth): string {
  const rows = weeksOf(days).map(
    (week) =>
      `<tr>${week
        .map((day) => {
          if (day === null) return "<td></td>";
          const lunar = day.lunar.day === 1 || day.lunar.day === 15 ? lunarText(day) : "";
          return `<td class="${dayClass(day)}"><b>${day.day}</b><small>${lunar}</small></td>`;
        })
        .join("")}</tr>`,
  );
  const list = days
    .map((day) => ({ day, text: shortNames(copy, day).join(", ") }))
    .filter(({ text }) => text !== "")
    .map(({ day, text }) => `<span class="${day.holiday ? "holiday" : ""}"><b>${day.day}</b> ${escape(text)}</span>`);
  return `<section><header>${figure(month)}<h2>${escape(standalone(date.months[month - 1] ?? ""))}</h2></header><table class="${rows.length > 5 ? "six" : ""}">${weekdayRow(date, false)}${rows.join("")}</table><p>${list.join(" ")}</p></section>`;
}

function legend(copy: CalendarCopy, lunar: string): string {
  return `<span><em class="ring">1</em>${escape(copy.print.rest)}</span><span><em class="dot"></em>${escape(copy.print.sonnal)}</span><span>${escape(lunar)}</span>`;
}

function foot(copy: CalendarCopy): string {
  return `<footer><span>${escape(copy.print.source)}</span><strong>crossfate.app</strong></footer>`;
}

function yearBody(copy: CalendarCopy, date: DateCopy): string {
  return `<main class="year">
<div class="top"><h1>${CALENDAR_YEAR}</h1><div><strong>${escape(copy.print.subtitle)}</strong><div class="legend">${legend(copy, copy.print.lunarYear)}</div></div></div>
${band(0)}
<div class="months">${CALENDAR_MONTHS.map((month) => smallMonth(copy, date, month)).join("")}</div>
${foot(copy)}
</main>`;
}

function monthBody(copy: CalendarCopy, date: DateCopy, { month, days }: CalendarMonth): string {
  const weeks = weeksOf(days);
  const custom = copy.customs[month - 1];
  const rows = weeks.map(
    (week) =>
      `<tr>${week
        .map((day) =>
          day === null
            ? '<td class="blank"></td>'
            : `<td class="${dayClass(day)}"><div><b>${day.day}</b><small${day.lunar.day === 1 || day.lunar.day === 15 ? ' class="turn"' : ""}>${lunarText(day)}</small></div>${names(copy, day)
                .map((name) => `<p>${escape(name)}</p>`)
                .join("")}</td>`,
        )
        .join("")}</tr>`,
  );
  const { month: name } = dateWords(date, days[0]?.date ?? "");
  return `<main class="month">
<div class="top">${figure(month)}<h1>${escape(standalone(name))}</h1><span class="of">${CALENDAR_YEAR}</span><p>${escape(custom?.text ?? "")}</p></div>
${band(month)}
<div class="body"><table style="--row:${(ROWS_HEIGHT / weeks.length).toFixed(2)}mm">${weekdayRow(date, true)}${rows.join("")}</table><aside><h2>${escape(copy.print.memo)}</h2>${"<i></i>".repeat(14)}</aside></div>
<div class="legend">${legend(copy, copy.print.lunarMonth)}</div>
${foot(copy)}
</main>`;
}

const STYLE = `
*{box-sizing:border-box;margin:0;padding:0}
body{color:${COLOR["kr-ottchil"]};font-family:var(--sans);-webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all}
h1,h2{font-family:var(--serif);font-weight:700}
table{border-collapse:collapse;table-layout:fixed;width:100%}
b,strong,h1,h2,small,td,em{font-variant-numeric:tabular-nums}
i,em{font-style:normal}
.band{display:flex;height:2.4mm;gap:.5mm}
.sunday,.holiday{color:${COLOR["kr-somok"]}}
.saturday{color:${COLOR["kr-jjok"]}}
.legend{display:flex;flex-wrap:wrap;gap:1mm 5mm;font-size:7.5pt;align-items:center}
.legend span{display:inline-flex;align-items:center;gap:1.5mm}
.ring{display:inline-block;min-width:3.8mm;text-align:center;font-weight:700;color:${COLOR["kr-somok"]};border:.35mm solid currentColor;line-height:3.2mm;font-size:7pt}
.dot{display:inline-block;width:1.2mm;height:1.2mm;background:${COLOR["kr-ottchil"]}}
footer{display:flex;justify-content:space-between;font-size:6.5pt;color:${COLOR["kr-ink-muted"]}}
footer strong{font-size:8pt;color:${COLOR["kr-ottchil"]}}
main{break-after:page;overflow:hidden;display:flex;flex-direction:column}
main:last-child{break-after:auto}

.year{width:210mm;height:297mm;padding:9mm 10mm 7mm}
.year .top{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:2.5mm}
.year h1{font-size:50pt;line-height:1;letter-spacing:-.02em}
.year .top>div{text-align:right}
.year .top strong{font-family:var(--serif);font-size:12pt}
.year .legend{justify-content:flex-end;margin-top:1.5mm}
.months{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);margin:3mm 0 2mm;min-height:0}
.months section{padding:2mm 2.5mm 1mm;border:.25mm solid ${COLOR["kr-seam-day"]};margin:0 -.25mm -.25mm 0;display:flex;flex-direction:column;min-height:0}
.months header{display:flex;align-items:center;gap:2mm;margin-bottom:.5mm}
.months svg{width:8mm;height:8mm}
.months h2{font-size:14pt;line-height:1}
.months th{font-size:6.5pt;font-weight:500;height:3.8mm}
.months td{height:6.7mm;text-align:center;vertical-align:top;position:relative;line-height:1}
.months td b{display:block;width:4.5mm;margin:.3mm auto 0;font-size:9.5pt;font-weight:500;line-height:2.8mm;padding-top:.8mm}
/* 이 글꼴들은 숫자가 줄 아래쪽에 앉아 덜 내린다. */
:is(:lang(ja),:lang(zh),:lang(vi)) .months td b{line-height:3.2mm;padding-top:.4mm}
.months .six td{height:6.1mm}
.months td.sunday b{font-weight:700}
.months td.holiday b{font-weight:700;outline:.3mm solid currentColor}
.months td.son::after{content:"";position:absolute;right:.4mm;top:.2mm;width:.9mm;height:.9mm;background:${COLOR["kr-ottchil"]}}
.months td small{display:block;height:1.5mm;margin-top:.45mm;font-size:5pt;line-height:1.5mm;color:${COLOR["kr-ink-muted"]}}
.months td.holiday small{margin-top:.8mm}
.months p{font-size:6.3pt;line-height:2.9mm;margin-top:auto}
.months p span{display:inline-block;margin-right:1.2mm}
.months p b{font-weight:700}

.month{width:297mm;height:210mm;padding:8mm 10mm 6mm}
.month .top{display:flex;align-items:flex-end;gap:4mm;margin-bottom:2.5mm}
.month .top svg{width:18mm;height:18mm}
.month h1{font-size:40pt;line-height:1}
.month .of{font-family:var(--serif);font-size:17pt;line-height:1.3}
.month .top p{flex:1;text-wrap:balance;text-align:right;font-size:10pt;line-height:1.5;font-family:var(--serif)}
.body{flex:1;display:flex;gap:4mm;margin:2.5mm 0 2mm;min-height:0}
.body table{flex:1}
.month th{height:6.5mm;font-size:9pt;font-weight:500;text-align:left;padding-left:1.5mm}
.month td{height:var(--row);border:.25mm solid ${COLOR["kr-seam-day"]};vertical-align:top;padding:1.2mm 1.5mm}
.month td div{display:flex;justify-content:space-between;align-items:flex-start}
.month td b{font-size:16pt;line-height:6.5mm;font-weight:500;min-width:7mm}
.month td.sunday b{font-weight:700}
.month td.holiday b{font-weight:700;border:.45mm solid currentColor;text-align:center;line-height:5.8mm;padding:0 .8mm}
.month td small{font-size:7.5pt;color:${COLOR["kr-ink-muted"]}}
.month td small.turn{font-weight:700;color:${COLOR["kr-ottchil"]}}
.month td.son small::before{content:"";display:inline-block;width:1.3mm;height:1.3mm;margin-right:1mm;background:${COLOR["kr-ottchil"]};vertical-align:.3mm}
.month td p{font-size:8pt;line-height:1.3;margin-top:.6mm;color:${COLOR["kr-ottchil"]}}
.month td.holiday p:first-of-type{font-weight:700;color:${COLOR["kr-somok"]}}
aside{width:44mm;margin-top:6.5mm;border:.25mm solid ${COLOR["kr-seam-day"]};padding:2mm 2mm 0;display:flex;flex-direction:column}
aside i{flex:1;border-bottom:.25mm solid ${COLOR["kr-seam"]}}
aside i:last-child{border:0}
aside h2{font-size:9.5pt}
.month footer{margin-top:1.5mm}
`;

export function printHtml(sheet: CalendarSheet, locale: AppLocale): string {
  const copy = calendarCopy(locale);
  const { date } = dateToolCopy(locale);
  const [serif, sans] = FONTS[locale];
  const query = [`${serif}:wght@700`, `${sans}:wght@400;500;700`].map((family) => `family=${family.replaceAll(" ", "+")}`).join("&");
  const body = sheet === "year" ? yearBody(copy, date) : CALENDAR_MONTHS.map((month) => monthBody(copy, date, month)).join("\n");
  return `<!doctype html>
<html lang="${LOCALE_SETTINGS[locale].lang}">
<head>
<meta charset="utf-8">
<title>${escape(copy.heading)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${query}&display=block">
<style>:root{--serif:"${serif}",serif;--sans:"${sans}",sans-serif}@page{size:A4 ${sheet === "year" ? "portrait" : "landscape"};margin:0}${STYLE}</style>
</head>
<body>
${body}
</body>
</html>
`;
}
