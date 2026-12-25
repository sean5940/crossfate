"use client";

/**
 * 「내 사주에 든 패」 를 그림으로 저장하거나 보낸다. 나가는 것은 패 이름뿐이다.
 * 생년월일과 여덟 글자는 주소에도 그림에도 싣지 않고 분석 이벤트도 보내지 않는다.
 */
import { useEffect, useState, useSyncExternalStore, type JSX } from "react";

import { KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { canNativeShare, copyShareUrl, nativeShare } from "@/components/omikuji/share-actions";
import { SINSAL_KINDS } from "@/content/sinsal/kinds";
import { downloadBlob } from "@/lib/bell/picture";
import { kakaoShareArgs, sendKakaoShare, useKakaoShare } from "@/lib/share/kakao";
import { CARD_ID, CARD_SLUGS, type CardSlug } from "@/lib/sinsal/cards";
import { isHeld } from "@/lib/sinsal/explain";
import { drawHeldCards } from "@/lib/sinsal/picture";
import { sharedCardsUrl } from "@/lib/sinsal/share";
import { countWord, josa } from "@/lib/sinsal/words";

import { useSinsal } from "./SinsalProvider";

const PICTURE_NAME = "sinsal.png";
const never = () => () => {};

const BUTTON =
  `${KR_LABEL} flex min-h-12 items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-mosi) px-3 py-2.5 text-(--kr-mosi) disabled:opacity-60 aria-disabled:opacity-60`;

/** 답이 나오고 든 패가 있을 때만 그린다. */
export function DeckShare(props: { pageUrl: string; kakaoKey: string | null; ux: string }): JSX.Element | null {
  const { outcome } = useSinsal();
  if (outcome === null) return null;
  const held = CARD_SLUGS.filter((slug) => isHeld(outcome.reading.results[CARD_ID[slug]]));
  return held.length === 0 ? null : <ShareButtons key={held.join()} held={held} {...props} />;
}

function ShareButtons({ held, pageUrl, kakaoKey, ux }: { held: readonly CardSlug[]; pageUrl: string; kakaoKey: string | null; ux: string }): JSX.Element {
  const kakao = useKakaoShare(kakaoKey);
  const canShare = useSyncExternalStore(never, () => canNativeShare(), () => false);
  const [picture, setPicture] = useState<Blob | null>(null);
  const [notice, setNotice] = useState<{ copied: boolean; message: string } | null>(null);
  const [opening, setOpening] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const url = sharedCardsUrl(pageUrl, held);
  const title = `내 사주에 든 패 ${countWord(held.length)}`;
  const names = held.map((slug) => SINSAL_KINDS[CARD_ID[slug]].name);
  const text = `제 사주에 든 신살은 ${[...names.slice(0, -1), josa(names.at(-1)!, "이에요")].join(", ")}. 생년월일을 넣으면 무슨 신살이 들었는지 볼 수 있어요.`;

  // 저장을 누르면 바로 내려받게 그림을 미리 그려 둔다.
  const cards = held.join();
  useEffect(() => {
    let live = true;
    void drawHeldCards({ title, slugs: cards.split(",") as CardSlug[], address: new URL(pageUrl).host + new URL(pageUrl).pathname }).then((blob) => {
      if (live) setPicture(blob);
    });
    return () => {
      live = false;
    };
  }, [cards, pageUrl, title]);

  // 앱 안 브라우저는 내려받기를 알림 없이 막는다. 그때는 화면에 띄운 그림을 길게 눌러 저장한다.
  useEffect(
    () => () => {
      if (saved !== null) URL.revokeObjectURL(saved);
    },
    [saved],
  );

  const save = () => {
    if (picture === null) return;
    downloadBlob(picture, PICTURE_NAME);
    setSaved(URL.createObjectURL(picture));
  };

  const copyOut = async (message: string) => setNotice({ copied: (await copyShareUrl(message)) === "copied", message });

  const send = async () => {
    if (opening) return;
    setNotice(null);
    if (kakao === "ready") {
      setOpening(true);
      const image = document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content ?? new URL("/og/ko/sinsal_index.jpg", pageUrl).toString();
      const sent = await sendKakaoShare(kakaoKey, kakaoShareArgs({ url, title: text, imageUrl: image }));
      setOpening(false);
      if (sent) return;
    }
    // 그림을 함께 넘기면 글과 주소를 버리는 앱이 있다. 주소의 미리보기에는 신살 대표 그림이 나오고 패 이름은 글에 있다.
    if (canShare && (await nativeShare({ url, file: null, text })) !== "failed") return;
    await copyOut(`${text}\n${url}`);
  };

  return (
    <div className="mt-5 max-w-[480px]">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" aria-disabled={opening || undefined} onClick={() => void send()} data-ux-key={`${ux}.send`} className={BUTTON}>
          <KrIcon name="send" size={20} />
          패 보내기
        </button>
        <button type="button" disabled={picture === null} onClick={save} data-ux-key={`${ux}.save`} className={BUTTON}>
          <KrIcon name="down" size={20} />
          그림 저장
        </button>
      </div>
      <button type="button" onClick={() => void copyOut(url)} data-ux-key={`${ux}.copy`} className={`${KR_LABEL} inline-flex min-h-12 items-center gap-1.5 underline underline-offset-4`}>
        <KrIcon name="link" size={20} />
        주소 복사
      </button>
      <p className={KR_LABEL}>패 이름만 나가요. 생년월일은 담지 않아요.</p>
      <div role="status" className={KR_LABEL}>
        {notice?.copied ? <p>복사했어요. 대화방에 붙여 넣으면 돼요.</p> : null}
        {notice?.copied === false ? (
          <>
            <p>복사하지 못했어요. 아래 글을 길게 눌러 복사해 주세요.</p>
            <p className="mt-1 break-all whitespace-pre-line select-all">{notice.message}</p>
          </>
        ) : null}
      </div>
      <div role="status" className={KR_LABEL}>
        {saved === null ? null : <p className="mt-2">그림을 만들었어요. 저장되지 않았으면 아래 그림을 길게 눌러 저장해 주세요.</p>}
      </div>
      {saved === null ? null : (
        // eslint-disable-next-line @next/next/no-img-element -- 브라우저가 방금 만든 그림이라 최적화할 주소가 없다
        <img src={saved} alt={`${title}: ${names.join(", ")}`} width={1080} height={1350} className="mx-auto mt-3 h-auto w-full max-w-60" />
      )}
    </div>
  );
}
