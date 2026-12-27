/** 궁합표 인쇄본의 HTML 이다. A4 세로 한 장에 표와 낱말 뜻과 주소만 담는다. `files.mts` 가 Chromium 으로 PDF 와 PNG 를 뽑는다. */
import { sideOf, tiesOf } from "@crossfate/engines/zodiac-match";

import { loadZodiacHub, zodiacMatchUi } from "@/content/zodiac-match";
import { LOCALE_SETTINGS } from "@/i18n/config";
import { KR_TOKENS, type KrColorToken } from "@/lib/design/kr-tokens";
import { ZODIAC_MATCH_PATH, type ZodiacTableLocale } from "@/lib/zodiac-match/paths";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { signNames, tieWordsOf } from "@/server/zodiac-match/names";

const COLOR = KR_TOKENS.light;

/** 제목 글꼴과 본문 글꼴이다. 모두 SIL OFL 1.1 글꼴이고 PDF 에는 쓰인 글자만 실린다. 태국어 밖의 언어는 Google Fonts 에서 받는다. */
const FONTS: Readonly<Record<ZodiacTableLocale, readonly [serif: string, sans: string]>> = {
  ko: ["Hahmlet", "Gothic A1"],
  en: ["Hahmlet", "Gothic A1"],
  ja: ["Noto Serif JP", "Noto Sans JP"],
  th: ["Noto Sans Thai", "Noto Sans Thai"],
};

/** 내려받지 않고 저장소의 파일로 그리는 글꼴이다. 자리는 `apps/web` 에서 본 것이고 `files.mts` 가 글 안에 싣는다. 태국 글자와 영문 글자가 함께 들어 있다. */
export const TABLE_FONT_FILES: Readonly<Partial<Record<ZodiacTableLocale, string>>> = { th: "public/og-fonts/noto-sans-thai-700.ttf" };

const escape = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

/** 화면의 표와 같은 칸 색이다. 두 갈래가 겹치면 비스듬히 반씩 가른다. */
function backgroundOf(a: number, b: number): string {
  const ties = tiesOf(a, b);
  const [first] = ties;
  if (first === undefined) return COLOR["kr-saemosi"];
  const tones: Readonly<Record<ReturnType<typeof sideOf>, KrColorToken>> = { good: "kr-yeonssuk", neighbor: "kr-yeonchija", bad: "kr-yeonjjok", same: "kr-skeleton" };
  const side = sideOf(first);
  const tone = COLOR[tones[side]];
  const rough = ties.some((tie) => sideOf(tie) === "bad");
  return rough && (side === "good" || side === "neighbor") ? `linear-gradient(135deg,${tone} 50%,${COLOR["kr-yeonjjok"]} 50%)` : tone;
}

const STYLE = `
*{box-sizing:border-box;margin:0;padding:0}
body{color:${COLOR["kr-ottchil"]};font-family:var(--sans);-webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all}
main{width:210mm;height:297mm;padding:12mm 11mm 9mm;display:flex;flex-direction:column;overflow:hidden;background:${COLOR["kr-saemosi"]}}
h1{font-family:var(--serif);font-size:30pt;line-height:1.2;font-weight:700}
.lead{font-size:10pt;line-height:1.5;margin-top:1mm}
table{border-collapse:collapse;table-layout:fixed;width:100%;margin-top:5mm}
th,td{border:.25mm solid ${COLOR["kr-seam-day"]};height:12.4mm;text-align:center;vertical-align:middle;font-size:8pt;line-height:1.25}
th{font-weight:700;font-size:9pt}
:lang(en) th{font-size:7.5pt}
:lang(en) td{font-size:7.5pt}
dl{flex:1;display:grid;grid-template-columns:repeat(2,1fr);gap:0 7mm;margin-top:6mm;align-content:start}
dl div{border-top:.25mm solid ${COLOR["kr-seam-day"]};padding:2mm 0;display:grid;grid-template-columns:23mm 1fr;gap:2mm}
dt{font-family:var(--serif);font-weight:700;font-size:11pt;line-height:1.35}
dt small{display:block;font-family:var(--sans);font-weight:400;font-size:7.5pt;color:${COLOR["kr-ink-muted"]}}
dd{font-size:8pt;line-height:1.5}
:lang(ja) dd{word-break:normal;font-size:7.5pt}
footer{display:flex;justify-content:space-between;align-items:flex-end;gap:6mm;font-size:8pt;line-height:1.5;color:${COLOR["kr-ink-muted"]}}
footer strong{font-size:10pt;color:${COLOR["kr-ottchil"]};white-space:nowrap}
`;

export async function printHtml(locale: ZodiacTableLocale): Promise<string> {
  const ui = zodiacMatchUi(locale);
  const { hub } = await loadZodiacHub(locale);
  const { tile } = signNames(locale);
  const words = tieWordsOf(hub);
  const [serif, sans] = FONTS[locale];
  const query = [`${serif}:wght@700`, `${sans}:wght@400;700`].map((family) => `family=${family.replaceAll(" ", "+")}`).join("&");
  const file = TABLE_FONT_FILES[locale];
  const [link, face] =
    file === undefined
      ? [`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${query}&display=block">\n`, ""]
      : ["", `@font-face{font-family:"${sans}";font-weight:700;src:url("repo:${file}")}:lang(th) :is(.lead,dd,footer span){word-break:normal!important}`];
  const head = `<tr><th></th>${tile.map((name) => `<th>${escape(name)}</th>`).join("")}</tr>`;
  const rows = DDI_SLUGS.map((_, a) => {
    const cells = DDI_SLUGS.map((__, b) => `<td style="background:${backgroundOf(a, b)}">${tiesOf(a, b).map((tie) => escape(words[tie])).join("<br>")}</td>`);
    return `<tr><th>${escape(tile[a] ?? "")}</th>${cells.join("")}</tr>`;
  });
  const list = hub.words.map(({ word, old, meaning }) => `<div><dt>${escape(word)}<small>${escape(old)}</small></dt><dd>${escape(meaning)}</dd></div>`);
  return `<!doctype html>
<html lang="${LOCALE_SETTINGS[locale].lang}">
<head>
<meta charset="utf-8">
<title>${escape(hub.tableTitle)}</title>
${link}<style>${face}:root{--serif:"${serif}",serif;--sans:"${sans}",sans-serif}@page{size:A4 portrait;margin:0}${STYLE}</style>
</head>
<body>
<main>
<h1>${escape(hub.tableTitle)}</h1>
<p class="lead">${escape(ui.table.caption)}</p>
<table>${head}${rows.join("")}</table>
<dl>${list.join("")}</dl>
<footer><span>${escape(ui.cutoff)}</span><strong>crossfate.app${locale === "ko" ? "" : `/${locale}`}${ZODIAC_MATCH_PATH}</strong></footer>
</main>
</body>
</html>
`;
}
