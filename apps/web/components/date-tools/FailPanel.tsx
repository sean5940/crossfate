import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { DateTool } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";

/** 계산하지 못했거나 인터넷이 끊겼을 때의 조각이다. */
export function FailPanel({
  tool,
  copy,
  offline,
  busy,
  onRetry,
}: {
  tool: DateTool;
  copy: DateToolScreenCopy;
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
            {offline ? copy.offlineTitle : copy.failTitle[tool]}
          </p>
        </div>
        <p data-ux-key={dateToolKey(tool, `${name}_reason`)} className={KR_BODY}>
          {offline ? copy.offlineReason : copy.failReason}
        </p>
        <Button uxKey={dateToolKey(tool, "retry")} aria-busy={busy || undefined} disabled={busy} onClick={onRetry}>
          {copy.retry}
        </Button>
      </Patch>
    </PatchGrid>
  );
}
