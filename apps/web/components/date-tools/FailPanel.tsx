import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateTool } from "@/lib/date-tools/entries";

import { dateToolKey, FAIL_TITLE } from "./messages";

/** 계산하지 못했거나 인터넷이 끊겼을 때의 조각이다. */
export function FailPanel({
  tool,
  offline,
  busy,
  onRetry,
}: {
  tool: DateTool;
  offline: boolean;
  busy: boolean;
  onRetry: () => void;
}): JSX.Element {
  const name = offline ? "offline" : "fail";
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-saemosi" weave className="space-y-3">
        <div className="flex items-center gap-2">
          <KrIcon name={offline ? "offline" : "warning"} />
          <p role="alert" data-ux-key={dateToolKey(tool, `${name}_title`)} className={KR_BRAND}>
            {offline ? "인터넷 연결이 끊겼어요" : FAIL_TITLE[tool]}
          </p>
        </div>
        <p data-ux-key={dateToolKey(tool, `${name}_reason`)} className={KR_BODY}>
          {offline
            ? "넣은 값은 그대로 있어요. 연결되면 다시 시도해 주세요."
            : "계산이 중간에 멈췄어요. 넣은 값은 그대로 있으니 다시 시도해 주세요."}
        </p>
        <Button uxKey={dateToolKey(tool, "retry")} aria-busy={busy || undefined} disabled={busy} onClick={onRetry}>
          다시 시도
        </Button>
      </Patch>
    </PatchGrid>
  );
}
