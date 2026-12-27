/**
 * 결제가 확인되기를 기다리는 자리다. 3초마다 다시 묻고 1분이 지나면 메일 주소를 알린다. 그 뒤에도 가끔 묻는다.
 * 돈이 나갔을 수 있는 때라 이 자리에는 다시 결제하는 단추를 두지 않는다.
 */
import { useEffect, useEffectEvent, useState, type JSX } from "react";

import { KR_BODY } from "@/components/newyear/kr-ui";

import { LinkedText } from "./LinkedText";
import { confirmWishPayment } from "./wish-api";

const EVERY_MS = 3_000;
const SLOW_AFTER_MS = 60_000;
const LATER_MS = 15_000;

export function WishChecking({
  wishKey,
  paid = false,
  copy,
  onHung,
  onNotPaid,
}: {
  /** 어느 소원지인지 모르면 null 이다. 그때는 묻지 않고 글만 보인다. */
  wishKey: string | null;
  /** 결제창이 냈다고 알린 뒤다. 포트원이 잠깐 모른다고 답해도 내지 않은 것으로 보지 않는다. */
  paid?: boolean;
  copy: { checking: string; slow: string };
  onHung(): void;
  onNotPaid(): void;
}): JSX.Element {
  const [slow, setSlow] = useState(false);
  const hung = useEffectEvent(onHung);
  const notPaid = useEffectEvent(onNotPaid);

  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    const look = async () => {
      const state = wishKey === null ? "checking" : await confirmWishPayment(wishKey);
      if (!live) return;
      if (state === "hung") return hung();
      if (state === "not_paid" && !paid) return notPaid();
      const late = Date.now() - started >= SLOW_AFTER_MS;
      if (late) setSlow(true);
      timer = setTimeout(() => void look(), late ? LATER_MS : EVERY_MS);
    };
    timer = setTimeout(() => void look(), 0);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [wishKey, paid]);

  return (
    <p role="status" className={`${KR_BODY} text-balance`}>
      {slow ? <LinkedText text={copy.slow} /> : copy.checking}
    </p>
  );
}
