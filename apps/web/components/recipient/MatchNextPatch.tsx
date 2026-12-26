/**
 * 궁합 화면에서 다음 사람을 부르는 조각이다. 서버 컴포넌트다.
 * 둘 가운데 하나를 만든 브라우저는 자기와 궁합을 본 사람이 모인 화면으로, 링크만 받은 브라우저는 자기 생년월일을 넣으러 간다.
 */
import type { JSX } from "react";
import type { Locale } from "@crossfate/narrate";

import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { withStartIntent } from "@/lib/start-intent";

import { recipientCopy } from "./copy";
import { recipientUxKey } from "./ux-key";

type ButtonVariant = "primary" | "secondary";

export function MatchNextPatch({
  locale,
  boardId,
  variant = "secondary",
}: {
  locale: Locale;
  /** 두 결과 가운데 이 브라우저가 만든 쪽이다. 둘 다 만들었으면 초대한 쪽이다. 없으면 링크만 받은 사람이다. */
  boardId: string | null;
  /** 채운 단추는 화면에 하나다. 공유 상자가 채운 단추를 쓰는 갈래에서는 테두리 단추로 둔다. */
  variant?: ButtonVariant;
}): JSX.Element {
  const copy = recipientCopy(locale);
  if (boardId === null) {
    return (
      // 채운 단추의 경계가 연쪽 위에서는 어두운 판에서 흐려진다.
      <Patch tone="kr-saemosi" weave uxKey={recipientUxKey("02", "visitor_match")}>
        <h2 className={`${KR_BRAND} break-keep`}>{copy.visitorTitle}</h2>
        <p className={`${KR_BODY} mt-1 break-keep`}>{copy.visitorBody}</p>
        <VisitorMatchButton locale={locale} variant={variant} uxKey={recipientUxKey("02", "visitor_button")} className="mt-4" />
      </Patch>
    );
  }
  return (
    <Patch tone="kr-yeonjjok" weave uxKey={recipientUxKey("02", "maker_invite")}>
      <h2 className={`${KR_BRAND} break-keep`}>{copy.makerTitle}</h2>
      <p className={`${KR_BODY} mt-1 break-keep`}>{copy.makerBody}</p>
      <Button
        variant={variant}
        href={localePath(locale, `/invite/${boardId}`)}
        uxKey={recipientUxKey("02", "maker_button")}
        className="mt-4"
      >
        {copy.makerButton}
      </Button>
    </Patch>
  );
}

/** 궁합을 보러 왔다는 시작 표시를 달고 생년월일 화면으로 간다. 생년월일을 내면 보낼 링크가 있는 화면이 열린다. */
export function VisitorMatchButton({
  locale,
  variant,
  uxKey,
  className,
}: {
  locale: Locale;
  variant: ButtonVariant;
  uxKey: string;
  className?: string;
}): JSX.Element {
  return (
    <Button variant={variant} href={withStartIntent(localePath(locale, "/birth"), "match")} uxKey={uxKey} className={className}>
      {recipientCopy(locale).visitorButton}
    </Button>
  );
}
