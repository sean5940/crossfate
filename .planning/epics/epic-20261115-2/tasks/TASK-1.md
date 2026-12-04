<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115-2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261115-2-001, UX-epic-20261115-2-01, UX-epic-20261115-2-02, UX-epic-20261115-2-03]
tested-by: [TC-epic-20261115-2-001, TC-epic-20261115-2-002, TC-epic-20261115-2-003, TC-epic-20261115-2-004, TC-epic-20261115-2-005, TC-epic-20261115-2-006, TC-epic-20261115-2-007, TC-epic-20261104-029]
decided-by: [ADR-0034, UXDR-0027]
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/context/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-2-TASK-1-211bfa16c241
---

# TASK-1: 공유·초대 버튼이 내보내는 링크에 수단·자리별 출처 표지를 붙인다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-epic-20261115-2-001(AC-epic-20261115-2-001), 화면 명세 UX-epic-20261115-2-01·02·03, UXDR-0027 2절 표지 값 표, ADR-0034 2.1·2.7(`context/TASK-1.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 공유·궁합 보내기·초대 링크·그룹 초대 상자의 버튼이 나가는 링크에 `utm_source`(실제로 나간 수단)·`utm_medium=share`·`utm_campaign`(자리)을 이 순서로 한 벌 붙여 내보낸다. 상자 모양·문구·보이는 주소와 GA4 이벤트, 받은 페이지의 화면·대표 주소는 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/traffic/share-tag.ts` 몸체(`shareCampaignOf`·`tagShareUrl`·`stripShareTag`). 다른 쿼리 조각은 원문 글자 그대로 두고 `URLSearchParams` 로 다시 쓰지 않는다(ADR 2.1).
  - `apps/web/components/ShareBar.tsx`: `ShareBar`(결과) 복사 `copy`, 공유 `native`(시트가 없어 복사로 대신하면 `copy`). `MatchShareBox`(궁합 보내기) 카카오 `sendScrap` 의 `requestUrl` 에 `kakao`, 복사 `copy`, 다른 앱 `native`. `match_share_click` 의 순서·`method` 는 그대로다. 보이는 주소 `<a>` 의 글과 `href` 는 표지 없는 그대로다.
  - `apps/web/components/InviteLink.tsx`·`apps/web/components/fortune-calendar/LinkActions.tsx`: 공유 `native`(시트가 없어 복사로 대신하면 `copy`), 복사 `copy`. props 와 호출부는 그대로다.
  - 비인수 단위 시험 고침: `apps/web/components/__tests__/match-share-box.test.tsx` 63·78행(복사·`sendScrap` 인자를 지금 주소 글자로 견준다)의 기대값을 `tagShareUrl(<지금 기대 주소>, <수단>)` 꼴로 바꾼다(ADR 2.7). 다른 단언은 그대로다.
  - 새 비인수 단위 시험(선택): `apps/web/lib/traffic/__tests__/share-tag.test.ts`.
- 명시적 제외 (non-goals): 인수 시험 파일(QA 소유. TC-epic-20261104-029 의 기대값은 TASK-0d 가 이미 고쳤다). UX Key(TASK-0a 가 달았다). 착지·연기 테스트·보고 스크립트(TASK-2). 페이지가 utm 을 읽거나 주소창에서 지우는 일(UXDR-0027 4절 B). GA4 `sanitizePageUrl`(ADR-0034 N절 상류 질문이 답을 받기 전까지 그대로). 결과 공유 상자에 카카오 버튼을 새로 다는 일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 TC-epic-20261104-042·043·045(이벤트 이름·매개변수·시점), TC-epic-20261104-022·023 과 fortune-calendar 그룹 TC(보이는 주소·`invite_link` 의 `href`), seo-geo-aeo 대표 주소 TC, 복사했다는 문구 2초·`aria-live`, 클립보드가 막힐 때 조용히 넘어가는 처리.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브의 스텁·Key·인수 테스트·골든이 epic root 에 있어야 한다)
- 외부 자원·결정: 없음. 카카오 SDK 는 운영에 없다(버튼이 그려지지 않는다). 시험은 대역으로 본다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-001"` 에서 TC-001 이 통과한다(캠페인 판정, 세 수단 표지, `%20` 보존·이미 있는 표지 한 벌·캠페인 없는 주소 그대로, `stripShareTag` 역).
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-00[2-5]"` 에서 TC-002·003·004·005 가 통과한다(세 자리 버튼마다 표지·순서, 표지를 뺀 주소가 골든과 글자까지 같음, 보이는 주소에 `utm_` 없음, `match_share_box_view`·`match_share_click` 매개변수 그대로).
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance/epic-20261115-2 integration_test/acceptance/epic-20261115-2 -t "TC-epic-20261115-2-00[67]"` 에서 TC-006·007(`baseline: green`)이 여전히 통과한다(표지 단 주소로 연 페이지의 상태·메타·대표 주소·`main` 글과 결제 이벤트가 표지 없는 주소와 같다).
- [ ] V4 [widget]: `corepack pnpm test test/acceptance/epic-20261104 test/acceptance/fortune-calendar integration_test/acceptance/fortune-calendar integration_test/acceptance/seo-geo-aeo` 에서 TC-epic-20261104-029 가 통과하고, 그 밖 TC 결과가 epic root 와 같다(새 실패 0, 견준 표를 PR 본문에 둔다).
- [ ] V5 [static]: CIC-0001 명령 다섯(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 모두 종료 코드 0 이다. 고친 `match-share-box.test.tsx` 의 시험 수가 epic root 와 같다.
- [ ] V6 [static]: `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 2절 대상 경로(`apps/web/lib/traffic/share-tag.ts`·그 단위 시험, 공유 부품 셋, `match-share-box.test.tsx`)와 `.planning/epics/epic-20261115-2/impl/TASK-1.md` 밖 경로를 담지 않는다. `integration_test/**`·`test/acceptance/**`·`apps/web/server/**`·`apps/web/worker.ts`·`scripts/**` 가 목록에 없다. Grep `utm_` 를 `apps/web/components/ShareBar.tsx`·`apps/web/components/InviteLink.tsx`·`apps/web/components/fortune-calendar/LinkActions.tsx` 에 돌린 결과가 0 줄이다(표지 글자는 `share-tag.ts` 한 곳에만 있다).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- Source 경로가 ADR 6절과 다르다: `ShareBar`·`MatchShareBox` 는 `components/ShareBar.tsx`, `InviteLink` 는 `components/InviteLink.tsx` 다(`context/TASK-0a.md` 4절). 파일을 옮기지 않는다.
- ADR 2.1 의 카카오 「카드 `content.link`·버튼 `link`」 꼴은 `sendDefault` 기준이다. Source 는 `sendScrap({ requestUrl })` 이라 표지를 `requestUrl` 에 붙인다. 카카오 호출 꼴을 바꾸지 않는다.
- `LinkActions` 는 그룹 초대 상자 두 자리(그룹 화면 `GroupInviteLink`, 결과 화면 `GroupArea`)가 함께 쓴다. 경로가 `/group/<id>/join` 이라 캠페인은 `group` 이다. 다른 경로를 받으면 `shareCampaignOf` 가 null 이라 링크가 그대로다.
- 남은 위험: 보이는 주소를 손으로 복사하면 표지가 없다(UXDR-0027 3절 Negative). 시험으로 막을 일이 아니다.
