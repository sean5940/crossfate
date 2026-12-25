"use client";

/** 휴가 낼 날을 고르면 이어 쉬는 칸이 물드는 도구와 그 날을 보내는 단추다. 고른 것은 보내는 글에만 들고 어디에도 저장하지 않는다. */
import { Fragment, useEffect, useRef, useState, type JSX } from "react";

import { ShareLink } from "@/components/bell/BellShare";
import { KR_LABEL } from "@/components/newyear/kr-ui";
import type { SeollalCopy } from "@/content/seollal";
import { seollalKey as key } from "@/lib/seollal/paths";
import type { LeavePlan, SleeveCell } from "@/server/seollal/view";

import { Sleeve } from "./Sleeve";

const CHOICE =
  `${KR_LABEL} flex min-h-12 cursor-pointer items-center justify-center rounded-[4px] border border-(--kr-text-muted) px-1 py-2 text-center whitespace-nowrap ` +
  "has-checked:border-2 has-checked:border-(--kr-ottchil) has-checked:bg-(--kr-yeonchija) has-checked:font-bold " +
  "dark:has-checked:border-(--kr-jagae) dark:has-checked:bg-(--kr-jagae) dark:has-checked:text-(--kr-ottchil) " +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";

export function LeaveTool({
  cells,
  plans,
  china,
  legend,
  send,
  url,
  image,
  kakaoKey,
}: {
  cells: readonly SleeveCell[];
  plans: readonly [LeavePlan, ...LeavePlan[]];
  china: string;
  legend: string;
  send: SeollalCopy["send"];
  url: string;
  image: string;
  kakaoKey: string | null;
}): JSX.Element {
  const [first] = plans;
  const [picked, setPicked] = useState(first.id);
  const plan = plans.find(({ id }) => id === picked) ?? first;
  const field = useRef<HTMLFieldSetElement>(null);

  // 화면 코드가 붙기 전에 고른 것을 상태로 옮긴다.
  useEffect(() => {
    const early = field.current?.querySelector<HTMLInputElement>("input:checked")?.value;
    if (early !== undefined) setPicked(early);
  }, []);

  return (
    <div className="grid gap-1.5">
      <Sleeve cells={cells} names={plan.names} china={china} />
      <fieldset ref={field} data-ux-key={key("leave")} className="min-w-0 max-w-[640px] print:hidden">
        <legend className={`${KR_LABEL} mb-1`}>{legend}</legend>
        <div className="grid grid-cols-2 gap-1.5 min-[360px]:grid-cols-4">
          {plans.map(({ id, label }) => (
            <label key={id} className={CHOICE}>
              <input type="radio" name="seollal-leave" value={id} checked={id === plan.id} autoComplete="off" onChange={() => setPicked(id)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" data-ux-key={key("result")} className={`${KR_LABEL} font-bold! print:hidden`}>
        {plan.result.split(/(?<=\.) /).map((sentence, index) => (
          <Fragment key={sentence}>
            {index === 0 ? null : " "}
            <span className="inline-block max-sm:block">{sentence}</span>
          </Fragment>
        ))}
      </p>
      <div className="max-w-[420px] print:hidden">
        <ShareLink copy={send} label={send.label} url={url} text={plan.shareText} image={image} kakaoKey={kakaoKey} quiet uxKeys={{ pass: key("send"), copy: key("copy") }} />
      </div>
    </div>
  );
}
