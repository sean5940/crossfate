/** 열두 줄 열두 칸 궁합표다. 좁은 폭에서는 한 글자만 적고 넓은 폭에서는 이름을 모두 적고 띠 쪽의 글로 잇는다. */
import { Fragment, type JSX } from "react";

import { sideOf, tiesOf } from "@crossfate/engines/zodiac-match";

import { Link } from "@/components/ui/Link";
import type { ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { zodiacEyeHref, zodiacSignHref } from "@/lib/zodiac-match/address";
import { pairVars, tieText, type SignNames, type TieWords } from "@/lib/zodiac-match/words";
import { DDI_SLUGS } from "@/server/newyear/constants";

const GOOD = "bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)";
const NEIGHBOR = "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil)";
const ROUGH = "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)";
/** 두 갈래가 겹친 칸은 비스듬히 반씩 가른다. */
const GOOD_ROUGH =
  "bg-[linear-gradient(135deg,var(--kr-yeonssuk)_50%,var(--kr-yeonjjok)_50%)] dark:bg-[linear-gradient(135deg,var(--kr-ssuk-night)_50%,var(--kr-jjok-night)_50%)]";
const NEIGHBOR_ROUGH =
  "bg-[linear-gradient(135deg,var(--kr-yeonchija)_50%,var(--kr-yeonjjok)_50%)] dark:bg-[linear-gradient(135deg,var(--kr-ottchil)_50%,var(--kr-jjok-night)_50%)]";
/** 어두운 판에서도 밝은 바탕이라 글자를 옻칠로 둔다. */
const SAME = "bg-(--kr-skeleton) dark:text-(--kr-ottchil)";
const NONE = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";

function toneOf(a: number, b: number): string {
  const ties = tiesOf(a, b);
  const [first] = ties;
  if (first === undefined) return NONE;
  const side = sideOf(first);
  const rough = ties.some((tie) => sideOf(tie) === "bad");
  if (side === "same") return SAME;
  if (side === "good") return rough ? GOOD_ROUGH : GOOD;
  if (side === "neighbor") return rough ? NEIGHBOR_ROUGH : NEIGHBOR;
  return ROUGH;
}

const SMALL = "max-[599px]:text-[11px] max-[599px]:tracking-[-0.04em]";

/** 짧게 적은 이름도 좁은 폭의 열두 칸에 넘치는 언어다. 태국어의 말띠는 더 줄이면 다른 뜻이 되어 글자를 한 단계 더 줄인다. */
function smallSigns(locale: string, name: string): string {
  if (locale === "th" && name.length > 5) return "whitespace-nowrap max-[599px]:text-[10px] max-[599px]:tracking-[-0.06em]";
  return locale === "en" || locale === "th" ? SMALL : "";
}

/** 칸을 읽어 주는 글의 앞머리다. 번체는 전각 부호를 쓴다. */
const readFrame = (locale: string): string => (locale === "zh-hant" ? "{a}\uff0c{b}\uff1a" : "{a}, {b}: ");

export function MatchTable({ locale, ui, names, words, uxKey }: { locale: ZodiacMatchLocale; ui: ZodiacUi["table"]; names: SignNames; words: TieWords; uxKey: string }): JSX.Element {
  return (
    <table
      data-ux-key={uxKey}
      className={
        "mt-3 w-full table-fixed border-separate border-spacing-px bg-(--kr-seam-line) text-center font-[family-name:var(--kr-font-sans)] text-[14px] leading-[18px] " +
        "[&_th]:bg-(--kr-saemosi) [&_th]:p-0 [&_th]:font-bold dark:[&_th]:bg-(--kr-ottchil-raised) [&_td]:h-8 [&_td]:p-0 min-[840px]:[&_td]:h-12"
      }
    >
      <caption className="bg-(--kr-bg) pb-2 text-left text-[13px] leading-[20px]">{ui.caption}</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">{ui.corner}</span>
          </th>
          {ui.signs.map((short, b) => (
            <th key={b} scope="col" className="h-8">
              <span aria-hidden="true" className={smallSigns(locale, short)}>
                {short}
              </span>
              <span className="sr-only">{names.full[b]}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {DDI_SLUGS.map((slug, a) => (
          <tr key={slug}>
            <th scope="row">
              <Link href={zodiacSignHref(locale, slug)} prefetch={false} className="flex h-8 items-center justify-center underline underline-offset-2 min-[840px]:h-12">
                <span aria-hidden="true" className={smallSigns(locale, ui.signs[a] ?? "")}>
                  {ui.signs[a]}
                </span>
                <span className="sr-only">{names.full[a]}</span>
              </Link>
            </th>
            {DDI_SLUGS.map((other, b) => (
              <Cell key={other} locale={locale} ui={ui} names={names} words={words} a={a} b={b} />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 태국어 사이 말은 낱말 가운데서 끊기지 않게 하나씩 붙든다. 칸보다 긴 「같은 띠」 만 안에서 줄을 바꾼다. */
function ThaiTies({ ties }: { ties: readonly string[] }): JSX.Element {
  return (
    <span>
      {ties.map((word, at) => (
        <Fragment key={word}>
          {at === 0 ? "" : " "}
          <span className={word.length > 12 ? undefined : "whitespace-nowrap"}>{word}</span>
        </Fragment>
      ))}
    </span>
  );
}

function Cell({ locale, ui, names, words, a, b }: { locale: ZodiacMatchLocale; ui: ZodiacUi["table"]; names: SignNames; words: TieWords; a: number; b: number }): JSX.Element {
  const ties = tiesOf(a, b);
  const [first] = ties;
  const read = `${fmt(readFrame(locale), pairVars(names, a, b))}${tieText(words, ties.length === 0 ? ["none"] : ties)}`;
  return (
    <td className={toneOf(a, b)}>
      <span className="min-[840px]:hidden">
        <span aria-hidden="true" className={locale === "th" ? `whitespace-nowrap ${SMALL}` : undefined}>
          {first === undefined ? "" : ui.letters[first]}
          {ties.length > 1 ? <sup className="text-[10px]">+</sup> : null}
        </span>
        <span className="sr-only">{read}</span>
      </span>
      <a href={zodiacEyeHref(locale, a, b)} aria-label={read} className="hidden h-full items-center justify-center text-[12px] leading-[15px] hover:underline min-[840px]:flex">
        {locale === "th" ? <ThaiTies ties={ties.map((tie) => words[tie])} /> : ties.map((tie) => words[tie]).join(" ")}
      </a>
    </td>
  );
}
