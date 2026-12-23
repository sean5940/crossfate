/**
 * 그룹 들어오기 페이지다 (ADR-0007 6절 `/[locale]/group/[id]/join`).
 * 단계가 닫혔으면 404 이고 한국어가 아닌 로캘은 저장소를 읽기 전에 한국어 주소로 307 이동한다.
 * 그룹이 없으면 그룹 없음 문구 한 줄이고 이미 멤버인 브라우저는 그룹 주소로 307 이동한다. 그 밖에는 들어오기 폼이다.
 * 주간 열람 기록은 남기지 않는다.
 */

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { NoGroupNotice } from "@/components/fortune-calendar/NoGroupNotice";
import { fcKeyAttr } from "@/components/fortune-calendar/ux-key";
import { PageFrame } from "@/components/ui/PageFrame";
import { pageContext } from "@/i18n/server";
import { getNow } from "@/server/fortune-calendar/now-source";
import { isKoreanLocale } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { groupPath } from "@/server/groups/group-actions";
import { koreanGroupRedirectPath } from "@/server/groups/group-redirect";
import { getGroupView } from "@/server/groups/group-view";

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale } = await pageContext(params);
  if (!isPhaseReleased("group")) notFound();
  const { id } = await params;
  if (!isKoreanLocale(locale)) redirect(koreanGroupRedirectPath(id, "join"));

  const view = await getGroupView({ groupId: id, locale, now: getNow() }, (await headers()).get("cookie"));
  if (view.kind === "member") redirect(groupPath(locale, id));

  if (view.kind === "no_group") {
    return (
      <PageFrame locale={locale} pathname={`/group/${id}/join`}>
        <div className="max-w-2xl pt-4" {...fcKeyAttr("06", "join_area")}>
          <NoGroupNotice screen="06" text={JOIN_MESSAGES_KO.noGroup} />
        </div>
      </PageFrame>
    );
  }
  return (
    <PageFrame locale={locale} pathname={`/group/${id}/join`}>
      <JoinForm groupId={id} locale={locale} messages={JOIN_MESSAGES_KO} />
    </PageFrame>
  );
}
