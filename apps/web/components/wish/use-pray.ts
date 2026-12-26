/** 같이 빌기를 누르는 동작이다. 누가 눌렀는지는 서버에 남기지 않고 이 브라우저에만 번호를 적어 둔다. */
import { useState } from "react";

import { prayWith, type WishTarget } from "./wish-api";
import { keepPrayed, readPrayed } from "./wish-memory";

export function usePray({ id, target, prayed, onPrayed, onGone }: { id: string; target: WishTarget; prayed: number; /** 더한 뒤의 횟수다. */ onPrayed?(count: number): void; onGone?(): void }): {
  count: number;
  /** 이 브라우저에서 이미 빌었다. */
  done: boolean;
  trouble: "busy" | "gone" | "failed" | null;
  sending: boolean;
  pray(): Promise<void>;
} {
  const [added, setAdded] = useState<number | null>(null);
  const [done, setDone] = useState(() => readPrayed().includes(id));
  const [trouble, setTrouble] = useState<"busy" | "gone" | "failed" | null>(null);
  const [sending, setSending] = useState(false);

  const pray = async () => {
    if (sending || done) return;
    setSending(true);
    setTrouble(null);
    const answer = await prayWith(target);
    setSending(false);
    if (typeof answer !== "number") {
      setTrouble(answer ?? "failed");
      if (answer === "gone") onGone?.();
      return;
    }
    keepPrayed(id);
    setAdded(answer);
    setDone(true);
    onPrayed?.(answer);
  };
  return { count: added ?? prayed, done, trouble, sending, pray };
}
