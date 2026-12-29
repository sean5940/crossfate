"use client";

/** 완성된 연하장 열두 장과 인사말 서른여섯 개를 펼쳐 둔 조각이다. 고르면 맨 위의 카드에 올라간다. */
import { memo, useId, type JSX } from "react";

import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import type { CardAnimal, CardCopy } from "@/components/newyear/NewyearCard";
import { HeadingText } from "@/components/ui/HeadingText";
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { helloAndText, withoutBreaks } from "@/lib/newyear/card-breaks";
import { GREETING_KINDS, type CardPick, type GreetingKind } from "@/lib/newyear/card-link";
import type { CardStyle } from "@/lib/newyear/card-scene";
import { SHELF_SIZE, SHELF_TO, shelfPicture, shelfStyle } from "@/lib/newyear/card-shelf";

/** 글 칸에 적을 때마다 연하장 화면이 다시 그려진다. 이 조각의 내용은 그대로라 `memo` 로 건너뛴다. */
export const CardShelf = memo(function CardShelf({
  locale,
  copy,
  toNames,
  animals,
  onChoose,
}: {
  locale: NewyearCardLocale;
  copy: CardCopy;
  toNames: Readonly<Record<GreetingKind, string>>;
  animals: readonly CardAnimal[];
  /** 모양을 주지 않으면 지금 모양을 그대로 둔다. */
  onChoose: (pick: CardPick, style?: CardStyle) => void;
}): JSX.Element {
  const id = useId();
  return (
    <KrPiece className="min-[1100px]:col-span-2" labelledBy={`${id}-cards`}>
      <h2 id={`${id}-cards`} className={KR_HEADLINE}>
        <HeadingText text={copy.shelf.title} locale={locale} />
      </h2>
      <p className={`${KR_BODY} mt-2`}>
        <HeadingText text={copy.shelf.note} locale={locale} />
      </p>
      <ul data-ux-key="ux.newyear_card.01.shelf" className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 min-[600px]:grid-cols-3 min-[1100px]:grid-cols-4">
        {animals.map(({ slug, name, greetings }, index) => {
          const choose = () => onChoose({ slug, to: SHELF_TO }, shelfStyle(index));
          return (
            <li key={slug} className="flex min-w-0 flex-col">
              {/* 그림을 단추 안에 넣으면 길게 눌러 저장하지 못하는 브라우저가 있다. 그림을 눌러도 아래 단추와 같은 일을 한다. */}
              {/* eslint-disable-next-line @next/next/no-img-element -- 저장해서 보내는 그림이라 크기를 바꾸지 않고 그대로 준다 */}
              <img
                src={shelfPicture(locale, slug)}
                alt={copy.art.replace("{name}", name).replace("{text}", helloAndText(locale, copy.hello[SHELF_TO], withoutBreaks(greetings[SHELF_TO])))}
                {...SHELF_SIZE}
                loading="lazy"
                decoding="async"
                onClick={choose}
                className="h-auto w-full outline-2 outline-(--kr-seam-line)"
              />
              {/* 이름이 두 줄이 되는 칸이 있어도 같은 줄의 단추가 나란히 놓인다. */}
              <p className={`${KR_LABEL} mt-2 flex-1 text-center`}>{name}</p>
              <button type="button" aria-label={`${name}, ${copy.shelf.use}`} onClick={choose} className={`${KR_SECONDARY_BUTTON} mt-1.5 px-2!`}>
                {copy.shelf.use}
              </button>
            </li>
          );
        })}
      </ul>

      <h3 className={`${KR_BRAND} mt-8`}>
        <HeadingText text={copy.shelf.texts} locale={locale} />
      </h3>
      <p className={`${KR_LABEL} mt-1`}>{copy.shelf.textsNote}</p>
      <div data-ux-key="ux.newyear_card.01.shelf_texts" className="mt-3 border-t border-(--kr-seam-line)">
        {GREETING_KINDS.map((to) => (
          <details key={to} open={to === SHELF_TO} className="group border-b border-(--kr-seam-line)">
            <summary className={`${KR_BODY} flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-bold [&::-webkit-details-marker]:hidden`}>
              {toNames[to]}
              <KrIcon name="down" size={20} className="group-open:rotate-180" />
            </summary>
            <ul className="min-[1100px]:grid min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
              {animals.map(({ slug, name, greetings }) => (
                // 글은 단추 밖에 둔다. 단추 안의 글은 길게 눌러 복사하지 못하는 브라우저가 있다.
                <li key={slug} className="border-t border-(--kr-seam-line) pt-1 pb-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className={`${KR_LABEL} font-bold!`}>{name}</p>
                    <button
                      type="button"
                      aria-label={`${name}, ${copy.shelf.put}`}
                      onClick={() => onChoose({ slug, to })}
                      className={`${KR_LABEL} min-h-12 shrink-0 underline decoration-1 underline-offset-4`}
                    >
                      {copy.shelf.put}
                    </button>
                  </div>
                  <p className={KR_BODY}>
                    <HeadingText text={withoutBreaks(greetings[to])} locale={locale} />
                  </p>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </KrPiece>
  );
});
