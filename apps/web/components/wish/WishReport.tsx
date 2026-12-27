/** 소원지를 신고하는 자리다. 「쓴 사람이 걱정돼요」 를 고르면 저희 서버에도 아무것도 보내지 않고 글도 가리지 않는다. */
import { useRef, useState, type JSX } from "react";
import { flushSync } from "react-dom";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type copy from "@/content/wish/copy.ko.json";

import { LinkedText } from "./LinkedText";
import { reportWish, type WishTarget } from "./wish-api";

export type WishReportCopy = (typeof copy)["report"];

type Step = "closed" | "choosing" | "sending" | "hidden" | "checked" | "care" | "failed";

export function WishReport({ target, copy, onGone }: { target: WishTarget; copy: WishReportCopy; /** 그사이 내려갔다. */ onGone(): void }): JSX.Element {
  const [step, setStep] = useState<Step>("closed");
  const boxRef = useRef<HTMLDivElement>(null);
  const choosing = step === "choosing" || step === "sending" || step === "failed";

  const open = () => {
    flushSync(() => setStep("choosing"));
    boxRef.current?.focus({ preventScroll: true });
    boxRef.current?.scrollIntoView?.({ block: "nearest" });
  };
  /** 고르는 단추가 사라진 자리에서 초점이 길을 잃지 않게 한다. */
  const finish = (last: "hidden" | "checked" | "care") => {
    flushSync(() => setStep(last));
    boxRef.current?.focus({ preventScroll: true });
  };
  const send = async () => {
    if (step === "sending") return;
    setStep("sending");
    const hidden = await reportWish(target);
    if (hidden === "gone") onGone();
    else if (hidden === null) setStep("failed");
    else finish(hidden ? "hidden" : "checked");
  };

  if (step === "closed") {
    return (
      <Button variant="link" onClick={open} className="mx-auto px-4">
        {copy.open}
      </Button>
    );
  }
  return (
    <div ref={boxRef} tabIndex={-1} className="grid scroll-mb-40 gap-2">
      {choosing ? (
        <>
          <Button variant="secondary" aria-disabled={step === "sending" || undefined} onClick={() => void send()}>
            {copy.bad}
          </Button>
          <Button variant="secondary" onClick={() => finish("care")}>
            {copy.worried}
          </Button>
        </>
      ) : null}
      <p role="status" className={`${KR_LABEL} text-center text-balance`}>
        {step === "hidden" || step === "checked" || step === "failed" ? copy[step] : step === "care" ? <LinkedText text={copy.care} /> : null}
      </p>
    </div>
  );
}
