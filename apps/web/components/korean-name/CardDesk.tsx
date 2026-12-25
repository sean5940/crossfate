/** 고른 이름을 카드로 만들어 저장하고 보내는 자리다. 그림을 그리는 모듈이 커서 이름을 고른 뒤에 받는다. */
import { useEffect, useRef, useState, useSyncExternalStore, type JSX } from "react";

import { NAME_CHARS, type KoreanName } from "@crossfate/engines/korean-name";

import { ELEMENT_BAND } from "@/components/date-tools/WoodType";
import { ShareMessage } from "@/components/date-tools/ShareMessage";
import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { SajuElement } from "@/content/date-tools/codes";
import type { KoreanNameCopy, NameTexts } from "@/content/korean-name";
import { fmt } from "@/i18n/format";
import { nameCardLocale, type KoreanNameLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";
import { downloadBlob } from "@/lib/bell/picture";
import { koreanNameHref, nameCardHref } from "@/lib/korean-name/address";
import { drawCard, type CardShape } from "@/lib/korean-name/card";
import { cardNameOf, meaningOf, readingOf, type NameGlyphs } from "@/lib/korean-name/card-name";
import { drawCardPicture } from "@/lib/korean-name/picture";
import { CARD_SHAPES } from "@/lib/korean-name/shapes";
import { canSpeakKorean, onVoices, speakKorean } from "@/lib/korean-name/speech";

import { HANGUL_FONT, HANJA_FONT } from "./fonts";
import { nameKey } from "./keys";
import { NameCard } from "./NameCard";

export const CARD_TITLE_ID = "korean-name-card";

/** 아이폰은 내려받은 그림이 파일 앱에 들어가 찾기 어렵다. 공유 창을 열면 바로 사진에 저장한다. */
function savesThroughSheet(file: File): boolean {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return apple && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

function SpeakerIcon(): JSX.Element {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" className="shrink-0">
      <path d="M4 9.5H8L13 5V19L8 14.5H4ZM16.5 9A4.5 4.5 0 0 1 16.5 15M18.8 6.5A8 8 0 0 1 18.8 17.5" />
    </svg>
  );
}

function Letters({ name, texts, elements, title, note }: { name: KoreanName; texts: NameTexts; elements: Readonly<Record<SajuElement, string>>; title: string; note: string | undefined }) {
  return (
    <div>
      <h3 className={`${KR_LABEL} font-bold`}>{title}</h3>
      <ul className="mt-1">
        {[...name.hanja].map((char, i) => {
          const element = NAME_CHARS[char]?.element ?? null;
          return (
            <li key={`${char}${i}`} className="flex min-h-14 items-center gap-3 border-t border-(--kr-seam-line) py-1.5 first:border-t-0">
              <span lang="zh-Hant" className={`${HANJA_FONT} text-[36px] leading-[44px]`}>
                {char}
              </span>
              <span lang="ko" className={`${HANGUL_FONT} text-[20px] leading-[28px]`}>
                {name.hangul.charAt(i)}
              </span>
              <span className={`${KR_BODY} min-w-0 flex-1`}>{texts.chars[char]}</span>
              {element === null ? null : <span className={`${KR_CAPTION} border border-(--kr-text-muted) px-2 py-0.5 font-bold ${ELEMENT_BAND[element]}`}>{elements[element]}</span>}
            </li>
          );
        })}
      </ul>
      {note === undefined ? null : <p className={`${KR_BODY} mt-1`}>{note}</p>}
    </div>
  );
}

export function CardDesk({
  name,
  shape,
  locale,
  copy,
  texts,
  cardTexts,
  glyphs,
  elements,
  onShape,
}: {
  name: KoreanName;
  shape: CardShape;
  locale: KoreanNameLocale;
  copy: KoreanNameCopy;
  texts: NameTexts;
  /** 카드와 보내는 글의 뜻이다. 화면의 언어와 다를 수 있다. */
  cardTexts: NameTexts;
  glyphs: NameGlyphs;
  elements: Readonly<Record<SajuElement, string>>;
  onShape: (shape: CardShape) => void;
}): JSX.Element {
  const words = copy.card;
  const canSpeak = useSyncExternalStore(onVoices, canSpeakKorean, () => false);
  const [saving, setSaving] = useState<"idle" | "busy" | "failed">("idle");
  const picture = useRef<Promise<Blob | null> | null>(null);

  const cardLocale = nameCardLocale(locale);
  const reading = readingOf(name, cardLocale);
  const meaning = meaningOf(name, cardTexts);
  const vars = { name: reading, hangul: name.hangul, meaning };
  const page = new URL(koreanNameHref(cardLocale), window.location.origin);
  const card = cardNameOf(name, cardLocale, cardTexts, glyphs);
  const cardWords = { invite: words.invite, address: `${page.host}${page.pathname}` };
  const draw = (one: CardShape, id: string) => drawCard(one, card, cardWords, id);
  const drawing = draw(shape, "card");

  // 사파리는 누른 뒤 시간이 지나면 공유 창을 열어 주지 않는다. 고른 카드의 그림을 미리 만들어 둔다.
  useEffect(() => {
    picture.current = null;
    const timer = setTimeout(() => {
      picture.current = drawCardPicture(drawing);
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 그림은 이름과 모양으로만 정해진다
  }, [name.id, shape]);

  async function save() {
    setSaving("busy");
    const blob = await (picture.current ?? drawCardPicture(drawing));
    if (blob === null) {
      setSaving("failed");
      return;
    }
    setSaving("idle");
    const file = new File([blob], `korean-name-${name.roman.toLowerCase()}-${shape}.png`, { type: "image/png" });
    if (savesThroughSheet(file)) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if ((error as { name?: unknown } | null)?.name === "AbortError") return;
      }
    }
    downloadBlob(blob, file.name);
  }

  return (
    <section aria-labelledby={CARD_TITLE_ID} className="min-w-0">
      <h2 id={CARD_TITLE_ID} tabIndex={-1} data-ux-key={nameKey("card_title")} className={`${KR_HEADLINE} mb-3 scroll-mt-3`}>
        {fmt(words.title, vars)}
      </h2>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 min-[840px]:grid-cols-[minmax(0,460fr)_minmax(0,436fr)] min-[840px]:gap-6">
        <div className="min-w-0">
          <NameCard drawing={drawing} label={fmt(words.alt, vars)} className="outline-2 outline-(--kr-seam-line) dark:outline-(--kr-ink-muted)" />
        </div>
        <div className="min-w-0 space-y-5">
          <fieldset className="min-w-0">
            <legend className={`${KR_LABEL} mb-2 font-bold`}>{words.shape}</legend>
            <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-3">
              {CARD_SHAPES.map((one) => (
                <button
                  key={one}
                  type="button"
                  data-ux-key={nameKey(`shape_${one}`)}
                  aria-pressed={one === shape}
                  onClick={() => onShape(one)}
                  className="group/shape min-w-0 cursor-pointer text-center"
                >
                  <NameCard
                    drawing={draw(one, `mini-${one}`)}
                    label={null}
                    className="outline-2 outline-(--kr-seam-line) dark:outline-(--kr-ink-muted) group-aria-pressed/shape:outline-4 group-aria-pressed/shape:outline-(--kr-hongwha)!"
                  />
                  <span className={`${KR_CAPTION} mt-2 block group-aria-pressed/shape:font-bold group-aria-pressed/shape:underline group-aria-pressed/shape:underline-offset-4`}>
                    {words.shapes[one]}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <button type="button" data-ux-key={nameKey("save")} disabled={saving === "busy"} onClick={() => void save()} className={KR_PRIMARY_BUTTON}>
              {saving === "busy" ? words.saving : words.save}
            </button>
            {saving === "failed" ? (
              <p role="alert" className={`${KR_LABEL} mt-2`}>
                {words.saveFailed}
              </p>
            ) : null}
            <ShareMessage
              key={`${name.id}-${shape}`}
              title={fmt(words.shareTitle, vars)}
              text={fmt(words.shareText, vars)}
              url={`${window.location.origin}${nameCardHref(cardLocale, name.id, shape)}`}
              words={{ share: words.share, note: words.shareNote, copied: words.copied, copyFailed: words.copyFailed }}
              uxKey={nameKey}
              beside={
                canSpeak ? (
                  <Button variant="secondary" uxKey={nameKey("hear")} onClick={() => speakKorean(name.hangul)}>
                    <SpeakerIcon />
                    {words.hear}
                  </Button>
                ) : undefined
              }
            />
          </div>
          <PatchGrid columns={1}>
            <Patch tone="kr-saemosi" weave className="max-[599px]:p-4">
              <Letters name={name} texts={texts} elements={elements} title={words.letters} note={copy.notes[name.id]} />
              <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{words.seal}</p>
            </Patch>
          </PatchGrid>
          <Button variant="link" href={publicPath(locale, "/birth")} uxKey={nameKey("chart")}>
            {words.chart}
          </Button>
        </div>
      </div>
    </section>
  );
}
