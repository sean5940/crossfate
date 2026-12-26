/** 소원지가 살아 있는지와 누구에게 펴지는지를 정하는 규칙이다. 두 저장소와 화면 응답이 모두 이것을 쓴다. */
import type { WishOnLine, WishRecord } from "./wish-store";

type Marks = Pick<WishRecord, "openWanted" | "review" | "reportedAt" | "linkReportedAt" | "reportCheckedAt">;

/** 걸려 있고 내려가지 않았고 돌려준 돈이 아니다. */
export function isAlive({ hungAt, downBy, purchase }: Pick<WishRecord, "hungAt" | "downBy" | "purchase">): boolean {
  return hungAt !== null && downBy === null && purchase !== null && purchase.settled && purchase.refundedAt === null;
}

/** 신고로 가렸다. 확인을 마친 글은 새 신고에도 가리지 않는다. */
export function isHidden({ reportCheckedAt, reportedAt, linkReportedAt }: Marks): boolean {
  return reportCheckedAt === null && (reportedAt !== null || linkReportedAt !== null);
}

/** 링크로 온 사람에게도 가렸다. */
export function isLinkHidden({ reportCheckedAt, linkReportedAt }: Marks): boolean {
  return reportCheckedAt === null && linkReportedAt !== null;
}

/** 줄에서 누구나 글을 읽는다. */
export function isOpened(marks: Marks): boolean {
  return marks.openWanted && marks.review === "ok" && !isHidden(marks);
}

export function onLine(wish: Marks & Pick<WishRecord, "id" | "whom" | "prayed" | "body">): WishOnLine {
  const { id, whom, prayed, body } = wish;
  return body !== null && isOpened(wish) ? { id, whom, prayed, folded: false, body } : { id, whom, prayed, folded: true };
}
