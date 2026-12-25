import type { JSX } from "react";

import { KR_CAPTION, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { stemIdOf, type Stem } from "@/content/date-tools/codes";
import type { ManseDayCopy } from "@/content/date-tools/manse/day";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { dayCardFile, dayCardImage, sharedDayHref } from "@/lib/date-tools/shared-day";
import { withStartIntent } from "@/lib/start-intent";

import { ShareMessage } from "./ShareMessage";

/** 일간 카드를 저장하고 보낸다. 그림과 주소, 글에는 일간 글자와 빗댄 물건만 있다. */
export function DayCardShare({
  copy: { locale },
  day,
  stem,
  uxKey,
}: {
  copy: DateToolScreenCopy;
  day: ManseDayCopy;
  stem: Stem;
  uxKey: (name: string) => string;
}): JSX.Element {
  const id = stemIdOf(stem);
  const { save, share, note, copied, copyFailed, shareTitle, shareText, match, matchNote } = day.card;
  const words = day.stems[id];
  return (
    <>
      <ShareMessage
        title={fmt(shareTitle, words)}
        text={fmt(shareText, words)}
        url={`${window.location.origin}${sharedDayHref(locale, id)}`}
        words={{ share, note, copied, copyFailed }}
        uxKey={(name) => uxKey(`day_${name}`)}
        beside={
          <a href={dayCardImage(locale, id)} download={`${dayCardFile(id)}.jpg`} data-ux-key={uxKey("day_save")} className={KR_SECONDARY_BUTTON}>
            {save}
          </a>
        }
      />
      <Button variant="link" href={withStartIntent(publicPath(locale, "/birth"), "match")} uxKey={uxKey("day_match")}>
        {match}
      </Button>
      <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{matchNote}</p>
    </>
  );
}
