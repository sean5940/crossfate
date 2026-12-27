/**
 * 그룹 페이지다 (ADR-0007 6절 `/[locale]/group/[id]`).
 * 단계가 닫혔으면 404 이고 그룹 화면이 없는 언어는 저장소를 읽기 전에 한국어 주소로 307 이동한다.
 * 멤버마다 화면 언어가 달라도 된다. 저장된 값은 점수를 내는 결과 id 뿐이라 글은 모두 보는 사람 언어로 만든다.
 * `getGroupView` 가 고른 갈래대로 그룹 없음 문구·들어오기 폼·멤버 화면을 그린다.
 * 멤버 화면은 간단판 목록 아래에 내 기준 그룹 상세 자리·지난해 목록·고른 지난해 요령 자리를 차례로 놓고 그 아래에 초대 링크와 나가기·지우기를 둔다.
 * 그룹이 있는 갈래는 주마다 첫 열람을 한 행 남기고 그룹 없음은 남기지 않는다.
 * 남의 그룹이 검색에 잡히면 사고라 `robots` 를 막는다.
 */

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";

import {
  groupPageMessages,
  joinMessages,
  joinVisibilityNotice,
  linkActionMessages,
} from "@/components/fortune-calendar/group-messages";
import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GroupDeepArea } from "@/components/fortune-calendar/GroupDeepArea";
import { GroupInviteLink } from "@/components/fortune-calendar/GroupInviteLink";
import { GroupPeerList } from "@/components/fortune-calendar/GroupPeerList";
import { GroupTipsArea } from "@/components/fortune-calendar/GroupTipsArea";
import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { NoGroupNotice } from "@/components/fortune-calendar/NoGroupNotice";
import { periodDeepMessages } from "@/components/fortune-calendar/messages";
import type { PeriodDeepMessages } from "@/components/fortune-calendar/messages";
import { PastPeriodList } from "@/components/fortune-calendar/PastPeriodList";
import { fcKeyAttr } from "@/components/fortune-calendar/ux-key";
import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { pageContext } from "@/i18n/server";
import { finishAfterResponse } from "@/lib/after-response";
import { kstYear } from "@/server/fortune-calendar/kst-period";
import { getNow } from "@/server/fortune-calendar/now-source";
import { periodCheckoutPath } from "@/server/fortune-calendar/products";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { groupHead } from "@/server/groups/group-head";
import { koreanGroupRedirectPath } from "@/server/groups/group-redirect";
import { getGroupView } from "@/server/groups/group-view";
import { joinConsent } from "@/server/groups/join-consent";
import { getWeeklyViewStore, recordWeeklyView } from "@/server/metrics/weekly-views";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return groupHead((await params).locale);
}

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ year?: string; paid?: string }>;
}) {
  const { locale } = await pageContext(params);
  if (!isPhaseReleased("group")) notFound();
  const { id } = await params;
  const query = await searchParams;
  if (!isFortuneCalendarLocale(locale)) redirect(koreanGroupRedirectPath(id, "group", query));

  const copy = fortuneScreens(locale);
  const messages = groupPageMessages(copy);
  const now = getNow();
  const requestHeaders = await headers();
  const view = await getGroupView(
    { groupId: id, locale, now, selectedYear: query?.year, paid: query?.paid },
    requestHeaders.get("cookie"),
  );

  if (view.kind === "no_group") {
    return (
      <PageFrame locale={locale} pathname={`/group/${id}`}>
        <NoGroupNotice screen="07" text={messages.noGroup} />
      </PageFrame>
    );
  }

  // 열람 기록은 화면보다 덜 중요하다. 저장소를 얻는 줄에서 던져도 그룹 화면은 그린다.
  try {
    await finishAfterResponse(
      recordWeeklyView({ kind: "group", targetId: id, now, headers: requestHeaders }, { store: getWeeklyViewStore() }),
    );
  } catch (error) {
    console.error(`[weekly-view] 저장소를 얻지 못함: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (view.kind === "join") {
    return (
      <PageFrame locale={locale} pathname={`/group/${id}`}>
        <JoinForm
          groupId={id}
          locale={locale}
          messages={joinMessages(copy)}
          visibilityNotice={joinVisibilityNotice(copy)}
          consent={joinConsent(locale)}
        />
      </PageFrame>
    );
  }

  // 함수는 클라이언트 컴포넌트로 넘기지 못한다(RSC 직렬화가 던진다). pastItem 은 서버에서 떼고 나머지만 넘긴다.
  // 함수 칸이 있는 그룹 화면 문구는 넘기지 않는다. 문구 자료(copy)를 넘기면 클라이언트 컴포넌트가 직접 만든다.
  const pastLabel = periodDeepMessages(copy, "group-deep", String(kstYear(now)), true).pastItem;
  const stripDeepMessages = (periodKey: string, isCurrent: boolean): Omit<PeriodDeepMessages, "pastItem"> => {
    const { pastItem: _pastItem, ...rest } = periodDeepMessages(copy, "group-deep", periodKey, isCurrent);
    return rest;
  };
  // 결제를 받지 않는 언어는 사지 않은 자리와 열기 전 자리가 없다. 빈 조각이 남지 않게 조각째 뺀다.
  const deepShown = view.deep !== null && (copy === undefined || view.deep.kind === "axes_open" || view.deep.kind === "all_left");
  const buyHref = periodCheckoutPath({ product: "group-deep", subjectId: id, locale });
  const groupPath = localePath(locale, `/group/${id}`);
  const paidYear = view.paid?.kind === "group" ? view.paid.year : null;
  const currentYear = kstYear(now);
  const pastItems = view.pastYears.map((year) => ({
    periodKey: String(year),
    label: pastLabel(String(year)),
    href: `${groupPath}?year=${year}`,
  }));

  return (
    <PageFrame locale={locale} pathname={`/group/${id}`}>
      <div className="max-w-2xl pt-4" {...fcKeyAttr("07", "group_page")}>
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h1 className={`${KR_HEADLINE} break-keep`} {...fcKeyAttr("07", "group_title")}>
              {messages.title}
            </h1>
            <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`} {...fcKeyAttr("07", "self_label")}>
              {messages.selfLabel(view.selfMemberNo)}
            </p>
            {view.selfSeasonCell !== null && (
              <>
                <p data-birth-cell="season" className={`${KR_BODY} mt-1 font-bold break-keep`}>
                  {view.selfSeasonCell.name}
                </p>
                <p data-birth-cell="season-basis" className={`${KR_CAPTION} break-keep text-(--kr-text-muted)`}>
                  {view.selfSeasonCell.basis}
                </p>
              </>
            )}
            <div className="mt-8">
              <GroupPeerList
                peers={view.peers}
                invitePath={view.invitePath}
                messages={messages}
                linkMessages={linkActionMessages(copy)}
                surface="group"
              />
            </div>
          </Patch>
          {view.deep !== null && deepShown && (
            <Patch tone="kr-saemosi" weave>
              <GroupDeepArea
                key={currentYear}
                copy={copy}
                groupId={view.groupId}
                viewerResultId={view.selfResultId}
                view={view.deep}
                deepMessages={stripDeepMessages(String(currentYear), true)}
                buyHref={buyHref}
                showPaidNotice={paidYear === currentYear}
              />
            </Patch>
          )}
          {(pastItems.length > 0 || view.selected !== null) && (
            <Patch tone="kr-saemosi" weave>
              <PastPeriodList
                screen="07"
                heading={messages.pastHeading}
                items={pastItems}
                selected={view.selected === null ? undefined : String(view.selected.year)}
              />
              {view.selected !== null && (
                <GroupTipsArea
                  key={view.selected.year}
                  copy={copy}
                  groupId={view.groupId}
                  viewerResultId={view.selfResultId}
                  year={view.selected.year}
                  view={view.selected.view}
                  axesOpen={view.deep?.kind === "axes_open"}
                  deepMessages={stripDeepMessages(String(view.selected.year), false)}
                  showPaidNotice={paidYear === view.selected.year}
                />
              )}
            </Patch>
          )}
          {view.peers.length > 0 && (
            // 채운 버튼의 경계 대비가 어두운 쑥색 위에서 3:1 에 못 미쳐 어두운 판에서 옻칠 면이 되는 톤을 쓴다.
            <Patch tone="kr-yeonchija" weave>
              <GroupInviteLink
                invitePath={view.invitePath}
                label={messages.inviteLinkLabel}
                linkMessages={linkActionMessages(copy)}
                surface="group"
              />
            </Patch>
          )}
        </PatchGrid>
        {/* 확인 창이 화면 전체를 덮어야 해서 조각 밖에 둔다. 조각은 쌓임 맥락을 새로 만든다. */}
        <div className="mt-8">
          <GroupActions
            groupId={view.groupId}
            isCreatorMember={view.isCreatorMember}
            isLastMember={view.isLastMember}
            viewerHasKeepablePurchase={view.viewerHasKeepablePurchase}
            copy={copy}
          />
        </div>
      </div>
    </PageFrame>
  );
}
