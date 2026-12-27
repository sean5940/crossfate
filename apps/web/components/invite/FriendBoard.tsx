/** 초대 링크 하나로 모인 궁합을 만든 사람에게 보이는 조각 둘이다. 서버 컴포넌트다. 이름과 갈래와 궁합 아이디와 유형 그림 이름만 받는다. */
import { Fragment, type JSX } from "react";

import type { BoardAxis } from "@crossfate/match";
import type { Locale } from "@crossfate/narrate";

import { KR_BODY, KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { TypeFace } from "@/components/TypeFace";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { friendBoardCopy, type FriendBoardCopy } from "@/i18n/friend-board";
import type { FriendBoard, FriendBoardPerson } from "@/server/invite/friend-board";

import { friendBoardUxKey } from "./ux-key";

/** 아무도 없을 때 장면 이름만 놓는 차례다. 사람이 든 뒤의 차례와 같다. */
const EMPTY_SLOTS: FriendBoard["slots"] = (["M2", "M5", "M3", "M4", "M1"] as const).map((axis) => ({ axis, people: [] }));

/** 같은 자리에 여럿이 들면 이만큼만 이름과 그림을 놓는다. */
const SLOT_NAMES = 3;

/** 펼쳐 두는 사람 수다. 나머지는 접는다. */
const OPEN_PEOPLE = 12;

function slotNote(copy: FriendBoardCopy, { people, capped }: Pick<FriendBoard, "people" | "capped">): string | null {
  if (people.length === 0) return null;
  if (people.length === 1) return copy.slotNoteOne;
  return capped ? copy.slotNoteCapped : copy.slotNote;
}

export function BoardSlots({
  locale,
  board,
  resultId,
}: {
  locale: Locale;
  board: Pick<FriendBoard, "people" | "slots" | "capped">;
  resultId: string;
}): JSX.Element {
  const copy = friendBoardCopy(locale);
  const empty = board.people.length === 0;
  const note = slotNote(copy, board);
  return (
    <Patch tone="kr-saemosi" uxKey={friendBoardUxKey("01", "slots")}>
      <dl aria-label={copy.title} className="divide-y divide-(--kr-seam-line)">
        {(empty ? EMPTY_SLOTS : board.slots).map(({ axis, people }) => (
          <div key={axis} className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 py-1.5">
            <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{slotLabel(copy, axis)}</dt>
            {people.length > 0 ? (
              // 그림과 이름은 한 덩어리다. 이름이 다음 줄로 내려가면 그림도 함께 내려간다.
              <dd className={`${KR_BRAND} flex min-w-0 items-center gap-2 [overflow-wrap:anywhere] break-keep`}>
                <span className="flex flex-none">
                  {people.slice(0, SLOT_NAMES).map(({ art }, i) => (
                    <TypeFace key={i} art={art} size={32} />
                  ))}
                </span>
                <SlotNames locale={locale} copy={copy} people={people} />
              </dd>
            ) : (
              <dd className={`${KR_LABEL} text-(--kr-text-muted)`}>{empty ? null : copy.slotEmpty}</dd>
            )}
          </div>
        ))}
      </dl>
      {note === null ? null : (
        <p data-ux-key={friendBoardUxKey("01", "slot_note")} className={`${KR_LABEL} mt-3 break-keep text-(--kr-text-muted)`}>
          {note}
        </p>
      )}
      {/* 궁합으로 시작한 사람은 결과 화면을 거치지 않고 여기로 온다. 자기 풀이로 갈 길을 둔다. */}
      <Button variant="link" href={localePath(locale, `/result/${resultId}`)} uxKey={friendBoardUxKey("01", "my_result")}>
        {copy.myResult}
      </Button>
    </Patch>
  );
}

const slotLabel = (copy: FriendBoardCopy, axis: BoardAxis) => copy.slots[axis];

/** 이름마다 한 덩어리다. 이름과 그 뒤의 번호나 쉼표나 「외 N명」 이 두 줄로 갈라지지 않는다. 한 줄보다 긴 이름만 그 안에서 줄이 바뀐다. */
function SlotNames({
  locale,
  copy,
  people,
}: {
  locale: Locale;
  copy: FriendBoardCopy;
  people: FriendBoard["slots"][number]["people"];
}): JSX.Element {
  const shown = people.slice(0, SLOT_NAMES);
  const more = people.length > SLOT_NAMES ? ` ${fmt(copy.slotMore, { count: people.length - SLOT_NAMES })}` : "";
  const [comma, gap] = locale === "ja" || locale === "zh-hant" ? ["、", ""] : [",", " "];
  return (
    <span className="min-w-0">
      {shown.map(({ name }, i) => (
        <Fragment key={i}>
          {i === 0 ? "" : gap}
          <span className="inline-block max-w-full">{`${name}${i === shown.length - 1 ? more : comma}`}</span>
        </Fragment>
      ))}
    </span>
  );
}

export function BoardPeople({ locale, people }: { locale: Locale; people: readonly FriendBoardPerson[] }): JSX.Element {
  const copy = friendBoardCopy(locale);
  const rest = people.slice(OPEN_PEOPLE);
  return (
    <Patch tone="kr-yeonjjok" weave uxKey={friendBoardUxKey("01", "people")}>
      <h2 className={`${KR_BRAND} break-keep`}>{copy.peopleTitle}</h2>
      <PeopleList locale={locale} copy={copy} people={people.slice(0, OPEN_PEOPLE)} />
      {rest.length === 0 ? null : (
        <details className="border-t border-(--kr-seam-line)">
          <summary className={`${KR_LABEL} flex min-h-12 cursor-pointer list-none items-center underline underline-offset-4`}>
            {fmt(copy.more, { count: rest.length })}
          </summary>
          <PeopleList locale={locale} copy={copy} people={rest} />
        </details>
      )}
    </Patch>
  );
}

function PeopleList({ locale, copy, people }: { locale: Locale; copy: FriendBoardCopy; people: readonly FriendBoardPerson[] }): JSX.Element {
  return (
    <ul className="mt-2 divide-y divide-(--kr-seam-line)">
      {people.map(({ matchId, name, art, line }) => (
        <li key={matchId}>
          {/* 줄 전체가 둘의 궁합 화면으로 가는 링크다. 상대의 결과 화면으로는 잇지 않는다. */}
          <Link
            href={localePath(locale, `/match/${matchId}`)}
            prefetch={false}
            data-ux-key={friendBoardUxKey("01", "person")}
            className="flex min-h-14 items-center gap-3 py-2"
          >
            <TypeFace art={art} size={48} lazy />
            <span className="flex min-w-0 flex-col">
              <span className={`${KR_BODY} font-bold underline underline-offset-4 [overflow-wrap:anywhere]`}>{name}</span>
              <span className={`${KR_LABEL} break-keep`}>{lineText(copy, line)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function lineText(copy: FriendBoardCopy, { kind, axis }: FriendBoardPerson["line"]): string {
  // 가장 가까운 갈래를 고를 때 M1 은 빠지므로(`pickBoard`) 그 글은 없다.
  return kind === "closest" && axis !== "M1" ? copy.closest[axis] : copy.fit[axis];
}
