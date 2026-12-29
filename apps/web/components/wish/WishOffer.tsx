/** 「소원지 걸기」 아래에서 1,000원 소원지를 권하는 자리다. 파는 동안에만 글이 넘어온다. 이미 건 브라우저에는 그 소원지로 가는 단추만 둔다. */
import { useSyncExternalStore, type JSX } from "react";

import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type copy from "@/content/wish/copy.ko.json";
import { needsCare } from "@/lib/bell/care";

import { openPage } from "./open-page";
import { EMPTY_DRAFT, readDraft, readMine, writeDraft } from "./wish-memory";

export type WishOfferCopy = (typeof copy)["offer"];

const never = () => () => {};

export function WishOffer({
  copy,
  own,
  fresh = false,
}: {
  copy: WishOfferCopy;
  /** 방금 직접 쓴 글이다. 고른 소원이면 없다. */
  own: string | undefined;
  /** 아직 무료 소원지를 걸지 않았다. 바로 위의 단추가 무료임을 함께 알린다. */
  fresh?: boolean;
}): JSX.Element | null {
  const mine = useSyncExternalStore(never, () => readMine()[0]?.key ?? null, () => null);

  /** 글은 주소에 싣지 않고 이 탭의 저장소로 옮긴다. 방문 통계가 도는 쪽이라 문서를 새로 연다. */
  const write = () => {
    // 고른 소원으로 왔거나 이미 가져가 고친 글이면 앞서 쓰던 것을 그대로 둔다.
    const had = readDraft();
    if (own !== undefined && (had.from !== own || had.text === "")) writeDraft({ ...EMPTY_DRAFT, key: had.key, text: own, carried: true, from: own });
    openPage("/bell/wish");
  };

  // 상담 창구 한 줄이 떠 있을 때는 돈 이야기를 하지 않는다.
  if (own !== undefined && needsCare(own)) return null;
  if (mine !== null) {
    return (
      <Button variant="secondary" onClick={() => openPage(`/wish/${mine}`)}>
        {copy.mine}
      </Button>
    );
  }
  return (
    <div className="mt-3 grid gap-2 border-t border-(--kr-ink-muted) pt-5 text-center">
      <p className={`${KR_BRAND} text-balance`}>{fresh ? copy.fresh : own === undefined ? copy.picked : copy.own}</p>
      <p className={`${KR_LABEL} text-balance text-(--kr-text-muted)`}>{fresh ? copy.freshBody : copy.body}</p>
      <Button variant="secondary" className="mt-1" onClick={write}>
        {copy.write}
      </Button>
    </div>
  );
}
