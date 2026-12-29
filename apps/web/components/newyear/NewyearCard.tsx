"use client";

/**
 * 새해 연하장이다. 고른 띠와 적은 글이 카드에 바로 나타난다.
 * 적은 글과 이름은 이 기기 밖으로 보내지 않는다. 주소에도 분석 이벤트에도 싣지 않는다.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import { CardArt } from "@/components/newyear/CardArt";
import { CardShelf } from "@/components/newyear/CardShelf";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { HeadingText } from "@/components/ui/HeadingText";
import { canNativeShare, copyShareUrl, nativeShare, shareImageFile } from "@/components/omikuji/share-actions";
import { Link } from "@/components/ui/Link";
import type copyByLocale from "@/i18n/newyear-card.json";
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { downloadBlob } from "@/lib/bell/picture";
import { helloAndText, markBreaks, withoutBreaks } from "@/lib/newyear/card-breaks";
import { cardShareUrl, GREETING_KINDS, readCardHash, type CardPick, type GreetingKind } from "@/lib/newyear/card-link";
import { drawCardPicture } from "@/lib/newyear/card-picture";
import { CARD_STYLES, cardScene, type CardStyle } from "@/lib/newyear/card-scene";
import type { DdiSlug } from "@/server/newyear/constants";
import type { CardGreeting } from "@/server/newyear/greetings";
import { kitImageSrc, type KitAsset } from "@/server/newyear/kit-names";

export type CardCopy = (typeof copyByLocale)["ko"];

export interface CardAnimal {
  slug: DdiSlug;
  /** 「양띠」 */
  name: string;
  /** 고르는 칸의 이름이다. 위에 「받을 사람의 띠」 가 있어 「양」 만 적는다. 네 글자면 좁은 칸의 테두리를 넘는다. */
  tile: string;
  asset: KitAsset;
  alt: string;
  /** 그 띠의 2027년 쪽 주소다. */
  path: string;
  /** 번체와 태국어는 줄을 바꿀 자리를 표시한 글이다(`lib/newyear/card-breaks.ts`). */
  greetings: Readonly<Record<GreetingKind, string>>;
}

/**
 * `shared` 는 공유 창이 닫힌 때, `sent` 는 공유 창 없이 그림을 내려받게 한 때다. 둘 다 글과 주소를 복사했을 때만 쓴다.
 * `uncopied` 는 공유 창이 없고 복사도 막혀 그림만 남은 때다. 글과 주소를 화면에 적어 손으로 복사하게 한다.
 */
type Notice = "shared" | "sent" | "uncopied" | "saved" | "copied" | "copy_failed" | "failed";

/** 누른 단추가 있던 곳이다. 안내는 누른 단추 가까이에 보인다. */
type Place = "card" | "form";

/** `draft` 는 고쳐 쓰는 글이고 null 이면 준비된 인사말을 쓴다. `kept` 는 그 앞에 쓰던 글들이고 뒤의 것부터 되돌린다. */
interface Writing {
  draft: string | null;
  kept: readonly string[];
}

/** 빈칸만 남긴 글은 간직하지 않는다. */
const written = (draft: string | null): readonly string[] => (draft === null || draft.trim() === "" ? [] : [draft]);
const putAway = ({ draft, kept }: Writing): Writing => ({ draft: null, kept: [...kept, ...written(draft)] });
/** 지금 고치던 글은 맨 앞에 넣는다. 거듭 누르면 간직한 글이 차례로 모두 나온다. */
const bringBack = ({ draft, kept }: Writing): Writing => ({ draft: kept.at(-1) ?? null, kept: [...written(draft), ...kept.slice(0, -1)] });

const FILE_NAME = "crossfate-newyear-card.png";
const uxKey = (name: string) => `ux.newyear_card.01.${name}`;

/**
 * 카드의 너비다. 처음 온 사람의 화면 아래를 쿠키 안내가 가려도 카드 바로 아래 「그림으로 보내기」 가 첫 화면에 다 보이게, 낮은 화면에서는 카드를 줄인다.
 * `--card-rest` 는 카드 말고 첫 화면에 드는 것의 높이다. 좁은 폭은 머리줄 56, 제목 52, 틈 8, 조각 여백 12, 단추 56 에 가장 높은 안내 159 와 숨 쉴 틈 5 를 더했다. 넓은 폭은 안내가 71 이다.
 * 카드는 가로 4, 세로 5 라 남은 높이에 0.8 을 곱한다. 주소창이 접힐 때 카드가 출렁이지 않게 `svh` 로 잰다.
 */
export const CARD_FRAME =
  "mx-auto w-full [--card-rest:348px] min-[1100px]:[--card-rest:272px] " +
  "supports-[height:1svh]:w-[clamp(220px,calc((100svh-var(--card-rest))*.8),100%)]";

/** 제목이 긴 언어다. 좁은 폭에서 두 줄이 되면 그만큼 카드를 더 줄여야 해서 글자를 화면 폭에 맞춘다. */
const LONG_TITLE: readonly NewyearCardLocale[] = ["en", "ja"];

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

export function NewyearCard({
  locale,
  copy,
  toNames,
  animals,
  lines,
  hubPath,
  more,
  address,
  limits,
  hangulFont,
}: {
  locale: NewyearCardLocale;
  copy: CardCopy;
  toNames: Readonly<Record<GreetingKind, string>>;
  animals: readonly CardAnimal[];
  /** 인사말 쪽에서 번호로 골라 온 글을 찾는 목록이다. */
  lines: readonly CardGreeting[];
  /** 띠별 운세 모음의 주소다. 받을 사람의 띠를 고르지 않았을 때 함께 보낸다. */
  hubPath: string;
  /** 인사말 쪽으로 가는 링크다. 그 쪽이 없는 언어에서는 null 이다. */
  more: { href: string; label: string } | null;
  /** 카드 아래에 적는 주소다. */
  address: string;
  limits: { text: number; name: number };
  /** 제목 글꼴에 한글이 없는 언어에서 한국말 인사를 그릴 글꼴의 클래스다(`--kr-font-hangul`). */
  hangulFont?: string;
}): JSX.Element {
  const id = useId();
  const linked = readCardHash(useSyncExternalStore(onHash, () => window.location.hash, () => ""));
  const [picked, setPicked] = useState<Partial<CardPick>>({});
  const [{ draft, kept }, setWriting] = useState<Writing>({ draft: null, kept: [] });
  const [name, setName] = useState("");
  const [fromShelf, setFromShelf] = useState(false);
  const [style, setStyle] = useState<CardStyle>("jogak");
  const [notice, setNotice] = useState<{ kind: Notice; of: string; at: Place } | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);
  const busy = useRef(false);
  const told = useRef<Record<Place, HTMLDivElement | null>>({ card: null, form: null });
  const field = useRef<HTMLTextAreaElement>(null);
  const art = useRef<SVGSVGElement>(null);
  const heldTop = useRef<number | null>(null);

  const slug = picked.slug ?? linked.slug;
  const to = picked.to ?? linked.to;
  const animal = animals.find((one) => one.slug === slug) ?? animals[0]!;
  // 받는 사람을 바꾸면 말높이가 달라지므로 골라 온 글 대신 띠의 인사말을 쓴다. 아래에 펼친 카드에서 고른 때도 그 카드의 글을 쓴다.
  const line = fromShelf ? undefined : lines.find((one) => one.id === linked.line && one.to === to)?.text;
  const ready = line ?? animal.greetings[to];
  const text = draft ?? withoutBreaks(ready);
  const noAnimal = linked.anyone === true && picked.slug === undefined;
  // 띠를 고르지 않았으면 그림만 올해의 양이고 어느 칸도 고른 것으로 보이지 않는다.
  const chosen = noAnimal ? null : slug;
  const scene = cardScene(style, { hello: copy.hello[to], text: markBreaks(locale, draft === null ? ready : withoutBreaks(draft)), name, seal: [copy.seal[0] ?? "", copy.seal[1] ?? ""], address });
  const dollSrc = kitImageSrc(animal.asset, 720);

  useEffect(() => () => {
    if (saved !== null) URL.revokeObjectURL(saved);
  }, [saved]);

  // 처음 온 사람은 화면 아래를 쿠키 안내가 가린다. 안내 글과 그림이 그 뒤에 숨으면 보이는 데까지 올린다.
  useEffect(() => {
    if (notice !== null) told.current[notice.at]?.scrollIntoView?.({ block: "nearest" });
  }, [notice]);

  // 카드를 고치면 카드 아래의 안내와 그림이 접힌다. 글 칸이 밀린 만큼 화면을 되돌려 고르거나 적고 있는 칸이 튀지 않게 한다.
  // 접힌 높이로 셈하지 않는다. 크롬이 스스로 되돌린 때(scroll anchoring)에는 두 번 밀린다.
  const hold = () => {
    heldTop.current = field.current?.getBoundingClientRect().top ?? null;
  };
  useLayoutEffect(() => {
    const held = heldTop.current;
    heldTop.current = null;
    if (held === null || field.current === null) return;
    const moved = field.current.getBoundingClientRect().top - held;
    if (moved !== 0) window.scrollBy({ top: moved, behavior: "instant" });
  });
  const write = (value: string) => {
    hold();
    setWriting((now) => ({ ...now, draft: value }));
  };
  const turnBack = (how: (now: Writing) => Writing) => {
    hold();
    setWriting(how);
  };
  const pick = (part: Partial<CardPick>) => {
    hold();
    setPicked((now) => ({ ...now, ...part }));
  };
  const dress = (one: CardStyle) => {
    hold();
    setStyle(one);
  };
  /**
   * 펼친 카드나 인사말을 골랐다. 그 카드가 보이는 맨 위로 올라간다. 초점을 카드에 두어 바뀐 띠와 글이 소리로 읽히고 다음 칸이 보내는 단추가 되게 한다.
   * 그림을 그리는 동안에는 바꾸지 않는다. 화면과 다른 카드가 나간다.
   */
  const choose = useCallback((whole: CardPick, look?: CardStyle) => {
    if (busy.current) return;
    setPicked(whole);
    setFromShelf(true);
    setWriting(putAway);
    if (look !== undefined) setStyle(look);
    art.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, []);

  const words = [copy.hello[to], text.trim(), name.trim()].filter(Boolean).join("\n");
  const pageUrl = () => cardShareUrl(noAnimal ? hubPath : animal.path, window.location.origin);
  const message = () => `${words}\n${pageUrl()}`;
  // 보내는 단추가 고르는 칸보다 위에 있다. 카드를 고치면 앞서 만든 그림과 안내를 내려 옛 카드를 저장하지 않게 한다.
  const card = [style, chosen, words].join("\n");
  const shown = notice?.of === card ? notice : null;
  const pictureOnly = shown?.kind === "saved" || shown?.kind === "uncopied";
  const tell = (kind: Notice, at: Place) => setNotice({ kind, of: card, at });
  const picture = () => {
    const styles = getComputedStyle(field.current ?? document.documentElement);
    return drawCardPicture(scene, dollSrc, styles.getPropertyValue("--kr-font-serif") || "serif", styles.getPropertyValue("--kr-font-hangul") || undefined);
  };

  /** 그리는 동안 거듭 누르면 그림이 두 번 나간다. 이미 그리고 있으면 거짓을 낸다. */
  const begin = () => {
    if (busy.current) return false;
    busy.current = true;
    setDrawing(true);
    setNotice(null);
    return true;
  };

  /** 그리자마자 푼다. 공유 창이 떠 있는 동안 단추가 잠겨 있지 않게 한다. */
  const draw = async () => {
    const blob = await picture();
    busy.current = false;
    setDrawing(false);
    return blob;
  };

  /** 앱 안 브라우저는 내려받기를 조용히 막는다. 만든 그림을 화면에도 두어 길게 눌러 저장할 수 있게 한다. */
  const keep = (blob: Blob, kind: "sent" | "uncopied" | "saved", at: Place) => {
    downloadBlob(blob, FILE_NAME);
    setSaved(URL.createObjectURL(blob));
    tell(kind, at);
  };

  const save = async () => {
    if (!begin()) return;
    const blob = await draw();
    if (blob === null) tell("failed", "card");
    else keep(blob, "saved", "card");
  };

  const sendImage = async (at: Place) => {
    if (!begin()) return;
    // 그림만 받고 글과 주소를 버리는 앱이 있어 복사도 해 둔다. 기다린 뒤에는 브라우저가 복사를 막을 수 있어 누른 그 순간에 부른다.
    const copying = copyShareUrl(message());
    const blob = await draw();
    const copied = (await copying) === "copied";
    if (blob === null) return tell("failed", at);
    const file = shareImageFile(blob, FILE_NAME);
    // 파일을 못 받는 공유 창에 주소만 보내지 않는다. 그림을 저장해 손으로 고르게 한다.
    const takesFile = canNativeShare() && navigator.canShare?.({ files: [file] }) === true;
    if (!takesFile || (await nativeShare({ url: pageUrl(), file, text: words })) === "failed") return keep(blob, copied ? "sent" : "uncopied", at);
    if (copied) tell("shared", at);
  };

  const sendText = async () => {
    setNotice(null);
    if (canNativeShare() && (await nativeShare({ url: pageUrl(), file: null, text: words })) !== "failed") return;
    tell((await copyShareUrl(message())) === "copied" ? "copied" : "copy_failed", "form");
  };

  // disabled 로 잠그면 누른 순간 초점이 사라진다.
  const lock = { "aria-busy": drawing || undefined, "aria-disabled": drawing || undefined };

  /** 누른 단추 아래에 보일 안내다. 다른 단추를 눌렀으면 없다. */
  const notes = (at: Place): ReactNode => {
    if (shown?.at !== at) return null;
    const { send } = copy;
    const { kind } = shown;
    const said = { shared: send.shared, sent: send.sent, uncopied: send.saved, saved: send.saved, copied: send.copied, copy_failed: send.copyFailed, failed: send.failed }[kind];
    return (
      <>
        <p className="font-bold">{said}</p>
        {(kind === "sent" || pictureOnly) && saved !== null ? (
          // 아래에 글과 주소도 적는 때는 한 화면에 들게 그림을 줄인다. 길게 눌러 저장하면 크기는 같다.
          // eslint-disable-next-line @next/next/no-img-element -- 브라우저가 방금 만든 그림이라 최적화할 주소가 없다
          <img src={saved} alt={send.savedAlt} width={1080} height={1350} className={`mt-3 h-auto w-full ${kind === "uncopied" ? "max-w-36" : "max-w-60"}`} />
        ) : null}
        {kind === "uncopied" ? <p className="mt-3 font-bold">{send.copyFailed}</p> : null}
        {kind === "copy_failed" || kind === "uncopied" ? <p className={`${KR_BODY} mt-1 break-all whitespace-pre-wrap select-all`}>{message()}</p> : null}
      </>
    );
  };

  return (
    <div className={`grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,456fr)_minmax(0,456fr)] min-[1100px]:gap-x-6${hangulFont === undefined ? "" : ` ${hangulFont}`}`}>
      <div className="min-w-0">
        {/* 안내가 뜬 동안에는 붙여 두지 않는다. 칸이 화면보다 길어져 안내가 잘린다. */}
        <div className={shown?.at === "card" ? undefined : "min-[1100px]:sticky min-[1100px]:top-6"}>
          <h1 className={`${KR_DISPLAY} pt-1 pb-2 text-center min-[1100px]:pt-3 min-[1100px]:pb-3${LONG_TITLE.includes(locale) ? " max-[430px]:text-[clamp(24px,7.5vw,32px)]" : ""}`}>
            <HeadingText text={copy.title} locale={locale} />
          </h1>
          <div className={`outline-2 outline-(--kr-seam-line) ${CARD_FRAME}`} data-newyear-card={style}>
            <CardArt ref={art} scene={scene} dollSrc={dollSrc} label={copy.art.replace("{name}", animal.name).replace("{text}", helloAndText(locale, copy.hello[to], text))} hangul={hangulFont !== undefined} />
          </div>
          {/* 처음 온 사람이 첫 화면에서 바로 보내게 카드 바로 아래에 둔다. 고르고 고친 사람은 폼 끝의 단추로 보낸다. */}
          <KrPiece as="div" tone="chija" className="mt-2 p-3!">
            <div className="flex gap-2">
              <button type="button" {...lock} onClick={() => void sendImage("card")} data-ux-key={uxKey("send_image")} className={`${KR_PRIMARY_BUTTON} min-w-0 flex-1 px-3! aria-disabled:opacity-60`}>
                <KrIcon name="send" size={20} />
                {copy.send.image}
              </button>
              <button type="button" {...lock} onClick={() => void save()} data-ux-key={uxKey("save")} className={`${KR_SECONDARY_BUTTON} w-auto! shrink-0 px-3! aria-disabled:opacity-60`}>
                <KrIcon name="down" size={20} />
                {copy.send.save}
              </button>
            </div>
            {/* 그림만 만든 때는 주소가 나가지 않는다. */}
            {pictureOnly ? null : <p className={`${KR_CAPTION} mt-2`}>{noAnimal ? copy.send.addressAny : copy.send.address.replace("{name}", animal.name)}</p>}
            <div ref={(node) => void (told.current.card = node)} role="status" className={`${KR_LABEL} mt-3 empty:mt-0`}>
              {notes("card")}
            </div>
          </KrPiece>
        </div>
      </div>

      <div className="grid min-w-0 content-start gap-0.5">
        <KrPiece as="div">
          <Choices legend={copy.form.ddi} className={`${animals.some((one) => one.tile.length > 3) ? "grid-cols-4" : "grid-cols-6"} gap-1`}>
            {animals.map((one) => (
              <label
                key={one.slug}
                className={
                  `${KR_CAPTION} relative flex min-w-0 cursor-pointer flex-col items-center gap-0.5 border-2 py-1 text-center ${FOCUS} ` +
                  (one.slug === chosen ?"border-(--kr-ottchil) bg-(--kr-yeonchija) font-bold dark:border-(--kr-jagae) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)" : "border-transparent")
                }
              >
                <input type="radio" name={`${id}-ddi`} checked={one.slug === chosen} onChange={() => pick({ slug: one.slug })} className="sr-only" />
                <span aria-hidden="true">
                  <KitFigure asset={one.asset} size={160} box={42} alt={one.alt} className="min-[1100px]:size-14!" />
                </span>
                {one.tile}
              </label>
            ))}
          </Choices>
          <Choices legend={copy.form.to} className="grid-cols-3 gap-2">
            {GREETING_KINDS.map((kind) => (
              <Choice key={kind} name={`${id}-to`} label={toNames[kind]} checked={kind === to} onChoose={() => pick({ to: kind })} />
            ))}
          </Choices>
          <Choices legend={copy.form.style} className="grid-cols-2 gap-2">
            {CARD_STYLES.map((one) => (
              <Choice key={one} name={`${id}-style`} label={copy.form.styles[one]} checked={one === style} onChoose={() => dress(one)} />
            ))}
          </Choices>
        </KrPiece>

        <KrPiece as="div">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={`${id}-text`} className={KR_BRAND}>
              {copy.form.text}
            </label>
            <span className={`${KR_CAPTION} text-(--kr-text-muted) tabular-nums`}>
              {text.length}/{limits.text}
            </span>
          </div>
          <textarea
            ref={field}
            id={`${id}-text`}
            rows={limits.text > 100 ? 7 : 5}
            maxLength={limits.text}
            autoComplete="off"
            value={text}
            onChange={(event) => write(event.target.value)}
            className={`${FIELD} mt-2 block resize-none py-3`}
          />
          <div className="flex flex-wrap gap-x-5">
            {more === null ? null : (
              <Link href={more.href} prefetch={false} data-ux-key={uxKey("greetings")} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
                {more.label}
              </Link>
            )}
            {draft === null ? null : (
              <button type="button" onClick={() => turnBack(putAway)} data-ux-key={uxKey("reset")} className={`${KR_LABEL} min-h-11 underline underline-offset-4`}>
                {copy.form.reset}
              </button>
            )}
            {kept.length === 0 ? null : (
              <button type="button" onClick={() => turnBack(bringBack)} data-ux-key={uxKey("restore")} className={`${KR_LABEL} min-h-11 underline underline-offset-4`}>
                {copy.form.restore}
              </button>
            )}
          </div>
          <label htmlFor={`${id}-name`} className="mt-4 flex items-baseline justify-between gap-3">
            <span className={KR_BRAND}>{copy.form.name}</span>
            <span className={`${KR_CAPTION} text-(--kr-text-muted)`}>{copy.form.nameHint}</span>
          </label>
          <input
            id={`${id}-name`}
            type="text"
            maxLength={limits.name}
            autoComplete="off"
            value={name}
            onChange={(event) => {
              hold();
              setName(event.target.value);
            }}
            className={`${FIELD} mt-2 h-14`}
          />
          <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{copy.form.privacy}</p>
          {/* 고르고 고친 사람은 카드 아래의 단추를 지나왔다. 되돌아가지 않고 여기서 보낸다. */}
          <div className="mt-4 grid gap-2">
            <button type="button" {...lock} onClick={() => void sendImage("form")} data-ux-key={uxKey("send_image_below")} className={`${KR_SECONDARY_BUTTON} aria-disabled:opacity-60`}>
              <KrIcon name="send" size={20} />
              {copy.send.image}
            </button>
            <button type="button" onClick={() => void sendText()} data-ux-key={uxKey("send_text")} className={KR_SECONDARY_BUTTON}>
              <KrIcon name="link" size={20} />
              {copy.send.text}
            </button>
          </div>
          <div ref={(node) => void (told.current.form = node)} role="status" className={`${KR_LABEL} mt-3 empty:mt-0`}>
            {notes("form")}
          </div>
        </KrPiece>
      </div>

      <CardShelf locale={locale} copy={copy} toNames={toNames} animals={animals} onChoose={choose} />
    </div>
  );
}

const FOCUS =
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";
const FIELD = `${KR_BODY} w-full rounded-[4px] border border-(--kr-text-muted) bg-(--kr-bg) px-4`;

function Choices({ legend, className, children }: { legend: string; className: string; children: ReactNode }): JSX.Element {
  return (
    <fieldset className="min-w-0 [fieldset+&]:mt-5">
      <legend className={KR_BRAND}>{legend}</legend>
      <div className={`mt-2 grid ${className}`}>{children}</div>
    </fieldset>
  );
}

function Choice({ name, label, checked, onChoose }: { name: string; label: string; checked: boolean; onChoose: () => void }): JSX.Element {
  return (
    <label
      className={
        `${KR_LABEL} relative flex min-h-12 cursor-pointer items-center justify-center gap-1 rounded-[4px] px-1 py-2 text-center ${FOCUS} ` +
        (checked
          ? "border-2 border-(--kr-ottchil) bg-(--kr-yeonchija) font-bold dark:border-(--kr-jagae) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)"
          : "border border-(--kr-text-muted) bg-(--kr-bg)")
      }
    >
      <input type="radio" name={name} checked={checked} onChange={onChoose} className="sr-only" />
      {checked ? <KrIcon name="check" size={20} className="max-[429px]:hidden" /> : null}
      {label}
    </label>
  );
}
