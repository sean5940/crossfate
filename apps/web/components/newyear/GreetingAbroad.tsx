/** 해외 언어의 인사말 쪽이다(`/en/newyear/greetings`). 한국말 새해 인사를 소리, 뜻, 쓰는 자리와 함께 보인다. */
import type { JSX } from "react";

import { CopiedNext, CopyBoard, CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { HANGUL_FONT, krHangul } from "@/components/newyear/greeting-font";
import { cardHref, copyNext, key, More, Section, Sources, TEXT_LINK, WHO_ID, WIDE } from "@/components/newyear/GreetingSheet";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_LETTER, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon, KrPiece, LETTER_LINES } from "@/components/newyear/kr-ui";
import { fillCopy } from "@/components/newyear/newyear-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { patchClass, type PatchTone } from "@/components/ui/Patch";
import type { AbroadBlock, AbroadCopy, AbroadGreetingsLocale, KoreanLine } from "@/content/newyear-greetings";
import cardCopy from "@/i18n/newyear-card.json";
import type { CalendarDay } from "@/lib/bell/when";
import { showsDecember, type GreetingTime } from "@/server/newyear/greeting-season";
import { linesInSeason, newYearElsewhere } from "@/server/newyear/greetings";
import { newyearCardPath } from "@/server/newyear/paths";
import { shownYear } from "@/server/newyear/shown-year";

const TILE_LOOK: readonly { span: string; tone: PatchTone }[] = [
  { span: "col-span-7", tone: "kr-yeonjjok" },
  { span: "col-span-5", tone: "kr-saemosi" },
  { span: "col-span-5", tone: "kr-yeonssuk" },
  { span: "col-span-7", tone: "kr-yeonchija" },
];

export function GreetingAbroad({ locale, copy, time }: { locale: AbroadGreetingsLocale; copy: AbroadCopy; time: GreetingTime }): JSX.Element {
  const { ui, faq, cardPiece } = copy;
  const values = dateValues(locale, copy, time.seollal);
  return (
    <CopyBoard words={{ copied: ui.copied, failed: ui.copyFailed }} next={copyNext(locale)}>
      <div className={locale !== "en" ? krHangul.variable : undefined}>
        <div className="grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-2">
          <Hero locale={locale} copy={copy} time={time} />
          <Who copy={copy} />
        </div>
        {blocksInSeason(copy.blocks, time).map((block) => (
          <Block key={block.id} locale={locale} copy={copy} block={block} time={time} values={values} />
        ))}
        <KrPiece className={WIDE}>
          <h2 className={KR_HEADLINE}>{faq.title}</h2>
          <div data-ux-key={key("faq")} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
            {faq.items.map(({ q, a }) => (
              <div key={q} className="border-t border-(--kr-seam-line) py-4">
                <h3 className={`${KR_BODY} font-bold`}>
                  <Mixed text={q} locale={locale} />
                </h3>
                <p className={`${KR_BODY} mt-1`}>
                  <Mixed text={a} locale={locale} />
                </p>
              </div>
            ))}
          </div>
        </KrPiece>
        {cardPiece === null || !time.card ? null : (
          <KrPiece as="div" tone="ssuk" className={WIDE}>
            <h2 className={KR_BRAND}>{cardPiece.title}</h2>
            <p className={`${KR_BODY} mt-1`}>{cardPiece.text}</p>
            <Link href={newyearCardPath(locale)} prefetch={false} data-ux-key={key("card")} className={`${KR_SECONDARY_BUTTON} mt-3`}>
              {cardCopy[locale].link.button}
              <KrIcon name="next" size={20} />
            </Link>
          </KrPiece>
        )}
        <More locale={locale} title={copy.more.title} time={time} />
        <Sources sources={copy.sources} />
      </div>
    </CopyBoard>
  );
}

const SEOLLAL_BLOCKS = ["seollal", "bow"];

/** 설 무렵에는 설날과 세배를 맨 앞에 둔다. 첫 글은 설에도 그대로 쓰는 말이라 바꾸지 않는다. */
function blocksInSeason(blocks: readonly AbroadBlock[], { season }: GreetingTime): readonly AbroadBlock[] {
  if (season !== "seollal") return blocks;
  const isSeollal = ({ id }: AbroadBlock) => SEOLLAL_BLOCKS.includes(id);
  return [...blocks.filter(isSeollal), ...blocks.filter((block) => !isSeollal(block))];
}

function dateValues(locale: AbroadGreetingsLocale, copy: AbroadCopy, seollal: CalendarDay): Record<string, string> {
  const show = ({ year, month, day }: CalendarDay, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(Date.UTC(year, month - 1, day));
  const dayOfYear = { month: "long", day: "numeric" } as const;
  const other = newYearElsewhere(seollal);
  return {
    year: String(shownYear(locale, seollal.year)),
    month: String(seollal.month),
    day: String(seollal.day),
    weekday: show(seollal, { weekday: "long" }),
    date: show(seollal, { weekday: "long", ...dayOfYear }),
    elsewhere: other === null ? "" : fillCopy(copy.elsewhere[other.where], { otherDate: show(other.date, dayOfYear) }),
  };
}

/** 글 속의 한글에 언어를 달아 화면 읽기 도구가 한국말로 읽게 한다. */
function Mixed({ text, locale }: { text: string; locale: AbroadGreetingsLocale }): JSX.Element {
  return (
    <>
      {text.split(/([\u3131-\u318e\uac00-\ud7a3]+(?: [\uac00-\ud7a3]+)*)/).map((part, index) =>
        index % 2 === 0 ? (
          <HeadingText key={index} text={part} locale={locale} />
        ) : (
          <span key={index} lang="ko">
            {part}
          </span>
        ),
      )}
    </>
  );
}

function Sound({ line, form }: { line: KoreanLine; form: string }): JSX.Element {
  return (
    <>
      {line.roman === undefined ? null : (
        <p lang="ko-Latn" className={`${KR_BODY} mt-1`}>
          {line.roman}
        </p>
      )}
      {line.sound === undefined ? null : <p className={`${KR_LABEL} mt-1`}>{fillCopy(form, { sound: line.sound })}</p>}
    </>
  );
}

/** 가장 널리 쓰는 인사 하나다. 채운 단추는 쪽에서 여기 하나뿐이다. */
function Hero({ locale, copy: { heading, hero, ui }, time }: { locale: AbroadGreetingsLocale; copy: AbroadCopy; time: GreetingTime }): JSX.Element {
  const href = cardHref(locale, hero, time);
  return (
    <div className="flex min-w-0 flex-col">
      {/* 두 칸으로 나뉘는 폭에서 한 줄이어야 옆의 제목과 조각이 나란히 선다. */}
      <h1 className={`${KR_DISPLAY} pt-3 pb-3 text-center min-[1100px]:text-left min-[1100px]:text-[28px]!`}>
        <HeadingText text={heading} locale={locale} />
      </h1>
      <div className={`${patchClass("kr-yeonchija")} grow px-4! pt-4! pb-2! outline-2 outline-(--kr-seam-line)`} data-ux-key={key("hero")}>
        <div className="bg-(--kr-saemosi) px-5 py-4 dark:bg-(--kr-ottchil)">
          <p id={hero.id} lang="ko" className={`${KR_LETTER} ${HANGUL_FONT} text-[26px]!`} style={LETTER_LINES}>
            {hero.text}
          </p>
          <Sound line={hero} form={ui.sound} />
        </div>
        <p className={`${KR_BODY} mt-2`}>{hero.meaning}</p>
        <CopyLine lineId={hero.id} label={ui.heroCopy} uxKey={key("hero.copy")} className={`${KR_PRIMARY_BUTTON} mt-2`} />
        <CopyFailed lineId={hero.id} />
        <p className={`${KR_LABEL} mt-3 pb-2`}>
          <Mixed text={hero.who ?? ""} locale={locale} />
        </p>
        <div className="flex flex-wrap gap-x-5 empty:hidden">
          {href === null ? null : (
            <Link href={href} prefetch={false} aria-describedby={hero.id} data-ux-key={key("hero.card")} className={TEXT_LINK}>
              {ui.heroCard}
            </Link>
          )}
          <CopiedNext lineId={hero.id} />
        </div>
      </div>
    </div>
  );
}

function Who({ copy: { ui, tiles } }: { copy: AbroadCopy }): JSX.Element {
  return (
    <nav id={WHO_ID} aria-labelledby={`${WHO_ID}-title`} className="flex min-w-0 scroll-mt-2 flex-col">
      <h2 id={`${WHO_ID}-title`} className={`${KR_HEADLINE} px-1 pt-5 pb-3 min-[1100px]:px-0`}>
        {ui.who}
      </h2>
      <ul className="grid grow grid-cols-12 gap-0.5 bg-(--kr-seam-line) outline-2 outline-(--kr-seam-line)">
        {tiles.map(({ id, label }, index) => {
          const { span, tone } = TILE_LOOK[index % TILE_LOOK.length]!;
          return (
            <li key={id} className={`${span} grid min-w-0`}>
              <Link
                href={`#${id}`}
                prefetch={false}
                data-ux-key={key(`who.${id}`)}
                className={`${patchClass(tone)} ${KR_LABEL} flex! min-h-16 items-center justify-center px-2! py-3! text-center`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Block({ locale, copy: { ui }, block, time, values }: { locale: AbroadGreetingsLocale; copy: AbroadCopy; block: AbroadBlock; time: GreetingTime; values: Record<string, string> }): JSX.Element {
  const words = showsDecember(time.season) ? block : (block.january ?? block);
  const lines = linesInSeason(block.lines ?? [], time.season);
  return (
    <Section group={{ id: block.id, title: <HeadingText text={words.title} locale={locale} /> }} again={lines.length === 0 ? null : ui.again}>
      {(words.paragraphs ?? [])
        .map((text) => fillCopy(text, values))
        .filter((text) => text !== "")
        .map((text) => (
          <p key={text} className={`${KR_BODY} mt-2`}>
            <Mixed text={text} locale={locale} />
          </p>
        ))}
      {lines.length === 0 ? null : (
        <ul className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
          {lines.map((line) => (
            <Line key={line.id} locale={locale} ui={ui} line={line} time={time} />
          ))}
        </ul>
      )}
      {block.spellings === undefined ? null : (
        <ul data-ux-key={key(block.id)} className="mt-3 grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
          {block.spellings.map(({ text, sound, why }) => (
            <li key={text} className="border-t border-(--kr-seam-line) py-4">
              <h3 className={`${KR_BRAND} flex flex-wrap items-baseline gap-x-3`}>
                <span lang="ko" className={HANGUL_FONT}>
                  {text}
                </span>
                <span className={KR_LABEL}>{sound}</span>
              </h3>
              <p className={`${KR_BODY} mt-1`}>
                <Mixed text={why} locale={locale} />
              </p>
            </li>
          ))}
        </ul>
      )}
      {words.note === undefined ? null : (
        <p className={`${KR_BODY} border-t border-(--kr-seam-line) pt-4 pb-3`}>
          <Mixed text={words.note} locale={locale} />
        </p>
      )}
    </Section>
  );
}

function Line({ locale, ui, line, time }: { locale: AbroadGreetingsLocale; ui: AbroadCopy["ui"]; line: KoreanLine; time: GreetingTime }): JSX.Element {
  const href = cardHref(locale, line, time);
  const { got } = line;
  return (
    <li data-ux-key={key(line.id)} className="flex min-w-0 flex-col border-t border-(--kr-seam-line) pt-4 pb-1">
      {got === undefined ? null : (
        <div className="mb-3">
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{ui.got}</p>
          <p lang="ko" className={`${KR_BRAND} ${HANGUL_FONT}`}>
            {got.text}
          </p>
          <p className={KR_LABEL}>{got.meaning}</p>
          <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{ui.back}</p>
        </div>
      )}
      <h3 id={line.id} lang="ko" className={`${KR_HEADLINE} ${HANGUL_FONT}`}>
        {line.text}
      </h3>
      <Sound line={line} form={ui.sound} />
      <p className={`${KR_BODY} mt-1`}>{line.meaning}</p>
      {line.who === undefined ? null : <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{line.who}</p>}
      <CopyFailed lineId={line.id} />
      <div className="mt-auto flex flex-wrap gap-x-2">
        <CopyLine lineId={line.id} label={ui.copy} uxKey={key(`${line.id}.copy`)} className={`${TEXT_LINK} min-w-20`} />
        {href === null ? null : (
          <Link href={href} prefetch={false} aria-describedby={line.id} data-ux-key={key(`${line.id}.card`)} className={`${TEXT_LINK} mr-3`}>
            {ui.card}
          </Link>
        )}
        <CopiedNext lineId={line.id} />
      </div>
    </li>
  );
}
