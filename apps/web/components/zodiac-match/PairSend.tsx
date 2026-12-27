/** 고른 두 띠를 그림으로 저장하고 주소로 보내는 자리다. 새 분석 이벤트를 만들지 않는다. */
import { useEffect, useRef, useState, type JSX } from "react";

import { verdictOf } from "@crossfate/engines/zodiac-match";

import { ShareMessage } from "@/components/date-tools/ShareMessage";
import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { markBreaks } from "@/lib/newyear/card-breaks";
import { savePicture } from "@/lib/share/save-picture";
import { pairQuery, type ZodiacPair } from "@/lib/zodiac-match/address";
import { drawPairPicture, PICTURE_HEIGHT, PICTURE_WIDTH, pairPicture } from "@/lib/zodiac-match/picture";
import { pairVars, type SignNames } from "@/lib/zodiac-match/words";
import { ddiSlugOf } from "@/server/newyear/constants";

import { hubKey } from "./keys";

export function PairSend({
  locale,
  words,
  names,
  pair,
  verdict,
  titles,
  pageUrl,
  early,
}: {
  locale: ZodiacMatchLocale;
  words: Pick<ZodiacUi, "pair" | "desk" | "said" | "shareText">;
  names: SignNames;
  pair: ZodiacPair;
  verdict: string;
  /** 두 눈의 제목이다. 아직 받지 못했으면 null 이고 그림은 받은 뒤에 그린다. */
  titles: readonly [string, string] | null;
  /** 허브의 절대 주소다. */
  pageUrl: string;
  /** 참이면 누르기 전에 그림을 미리 만든다. 짝을 고르지 않은 사람에게는 만들지 않는다. */
  early: boolean;
}): JSX.Element {
  const { a, b } = pair;
  const { desk } = words;
  const [saving, setSaving] = useState<"idle" | "busy" | "failed">("idle");
  const [saved, setSaved] = useState<string | null>(null);
  const picture = useRef<Promise<Blob | null> | null>(null);
  const pairName = fmt(words.pair, pairVars(names, a, b));

  function draw(): Promise<Blob | null> {
    if (titles === null) return Promise.resolve(null);
    const { host, pathname } = new URL(pageUrl);
    // 낱말 사이를 띄지 않는 언어는 줄을 바꿔도 되는 자리를 표시해 넘긴다. 이 그림은 브라우저에서만 그린다.
    const eye = (from: number, to: number, title: string) => ({ label: fmt(desk.eye, pairVars(names, from, to)), title: markBreaks(locale, title) });
    const content = { pair: pairName, verdict, eyes: [eye(a, b, titles[0]), eye(b, a, titles[1])] as const, address: `${host}${pathname}` };
    return drawPairPicture(pairPicture(a, b, content), getComputedStyle(document.documentElement).getPropertyValue("--kr-font-serif") || "serif");
  }

  // 사파리는 누른 뒤 시간이 지나면 공유 창을 열어 주지 않는다. 고른 짝의 그림을 미리 만들어 둔다.
  const ready = titles !== null;
  useEffect(() => {
    if (!early || !ready) return;
    const timer = setTimeout(() => {
      picture.current = draw();
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 짝이 바뀌면 부품을 새로 만든다. 그림은 짝과 제목으로만 정해진다
  }, [early, ready]);

  useEffect(
    () => () => {
      if (saved !== null) URL.revokeObjectURL(saved);
    },
    [saved],
  );

  async function save() {
    setSaving("busy");
    const blob = await (picture.current ?? draw());
    if (blob === null) {
      picture.current = null;
      setSaving("failed");
      return;
    }
    setSaving("idle");
    const how = await savePicture(blob, `zodiac-match-${ddiSlugOf(a)}-${ddiSlugOf(b)}.png`);
    // 앱 안 브라우저는 내려받기를 조용히 막는다. 그림을 화면에도 두어 길게 눌러 저장하게 한다.
    if (how === "download") setSaved(URL.createObjectURL(blob));
  }

  return (
    <>
      <ShareMessage
        title={pairName}
        text={fmt(words.shareText, { pair: pairName, said: words.said[verdictOf(a, b)] })}
        url={`${pageUrl}${pairQuery(pair)}`}
        words={{ share: desk.share, note: desk.shareNote, copied: desk.copied, copyFailed: desk.copyFailed }}
        uxKey={hubKey}
        beside={
          <Button variant="secondary" uxKey={hubKey("save")} disabled={saving === "busy" || !ready} onClick={() => void save()}>
            {saving === "busy" ? desk.saving : desk.save}
          </Button>
        }
      />
      <div role="status" className={KR_LABEL}>
        {saving === "failed" ? <p className="mt-2">{desk.saveFailed}</p> : null}
        {saved === null ? null : <p className="mt-2">{desk.saved}</p>}
      </div>
      {saved === null ? null : (
        // eslint-disable-next-line @next/next/no-img-element -- 브라우저에서 방금 만든 그림이라 최적화할 파일이 없다
        <img src={saved} width={PICTURE_WIDTH} height={PICTURE_HEIGHT} alt={fmt(desk.savedAlt, { pair: pairName })} className="mt-3 h-auto w-full outline-2 outline-(--kr-seam-line)" />
      )}
    </>
  );
}
