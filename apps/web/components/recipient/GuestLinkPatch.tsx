/**
 * 초대받아 궁합을 본 사람이 자기 링크를 보내는 조각이다. 서버 컴포넌트다.
 * 그 사람의 화면에는 초대한 사람이 벌써 들어 있다. 여기서 바로 보내면 다음 친구가 이어진다.
 */
import type { JSX } from "react";
import type { Locale } from "@crossfate/narrate";

import { friendBoardUxKey } from "@/components/invite/ux-key";
import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { SendLinkButton } from "@/components/share/SendLinkButton";
import { Button } from "@/components/ui/Button";
import { Patch } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy, sendCopyOf } from "@/i18n/friend-board";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { inviteShareImage, kakaoKeyFor } from "@/server/invite/invite-send";

import { recipientCopy } from "./copy";

export function GuestLinkPatch({
  locale,
  myId,
  matchId,
  inviterName,
}: {
  locale: Locale;
  /** 초대받은 사람이 만든 결과다. 그 사람의 초대 링크가 이 아이디로 된다. */
  myId: string;
  matchId: string;
  /** 「님」 까지 붙인 이름이다. 이름을 비웠으면 null 이다. */
  inviterName: string | null;
}): JSX.Element {
  const copy = friendBoardCopy(locale);
  const name = inviterName ?? copy.inviter;
  const sendCopy = sendCopyOf(copy);
  const kakaoKey = kakaoKeyFor(locale);
  const matchPath = publicPath(locale, `/match/${matchId}`);
  return (
    <Patch tone="kr-saemosi" weave uxKey={friendBoardUxKey("02", "guest_link")}>
      <h2 className={`${KR_BRAND} break-keep`}>{copy.guestTitle}</h2>
      <p className={`${KR_BODY} mt-1 break-keep [overflow-wrap:anywhere]`}>{fmt(copy.guestBody, { name })}</p>
      <div className="mt-4 grid gap-2">
        <SendLinkButton
          path={publicPath(locale, `/invite/${myId}`)}
          text={getMessages(locale).ui.inviteLink.shareText}
          image={inviteShareImage(locale)}
          kakaoKey={kakaoKey}
          label={copy.send}
          copy={sendCopy}
          variant="primary"
          uxKey={friendBoardUxKey("02", "send")}
        />
        <SendLinkButton
          path={matchPath}
          text={copy.guestTellText}
          image={`${matchPath}/opengraph-image`}
          kakaoKey={kakaoKey}
          label={inviterName === null ? copy.guestTellUnnamed : fmt(copy.guestTell, { name })}
          copy={sendCopy}
          variant="secondary"
          uxKey={friendBoardUxKey("02", "tell")}
        />
      </div>
      <Button variant="link" href={localePath(locale, `/invite/${myId}`)} uxKey={friendBoardUxKey("02", "open_board")} className="mt-1">
        {recipientCopy(locale).makerButton}
      </Button>
      <p className={`${KR_CAPTION} break-keep [overflow-wrap:anywhere] text-(--kr-text-muted)`}>{fmt(copy.guestNote, { name })}</p>
    </Patch>
  );
}
