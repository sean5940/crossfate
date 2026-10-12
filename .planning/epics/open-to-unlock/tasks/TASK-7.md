<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-12
status: todo
epic-key: open-to-unlock
task-id: TASK-7
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-open-to-unlock-016, UX-open-to-unlock-03]
tested-by: [TC-open-to-unlock-027, TC-open-to-unlock-028]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-5.md
supersedes: null
superseded-by: null
---

# TASK-7: 약관·환불 정책 페이지의 기존 환불 조항 뒤에 열어보기와 환불 절 세 문장을 더하고 열어보기 코드보다 먼저 따로 배포할 수 있게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-016, UX-open-to-unlock-03(brief.md 5.3), UXDR-0002 2절 약관 절 문구(brief.md 5.5). payment-launch TASK-5 약관 개정과의 겹침 정리와 ADR-0003 2절 배포 순서 2(약관 절만 담은 배포).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구매자는 환불 정책 페이지에서 열어보기를 누르는 때 제공이 시작되고 그 뒤 청약철회를 할 수 없다는 것, 열기 전 168시간 이내 문의로 전액 환불된다는 것(문의 시각 기준, 문의 뒤 열면 환불 안 됨), 열기 전에 목차를 보인다는 것을 읽는다. 운영자는 이 task 가 머지된 main 커밋을 결과·궁합 페이지와 열어보기 route handler 를 바꾸지 않은 채 운영에 낼 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/terms-messages.ts`·`OpenStepTermsSection.tsx`(ADR-0003 6절): Key `ux.open_to_unlock.03.open_terms`(`section`)·`.open_terms_heading`(`h2`)·`.clause_open_start`·`.clause_refund_window`·`.clause_toc_preview`(`p`). Key 속성 이름은 TASK-0a 스텁의 `UX_KEY_ATTR` 를 쓴다(화면 03 은 `uxKey` 의 `OpenStepScreen` 밖이라 Key 문자열을 상수로 둔다).
  - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 환불 정책 slug(TASK-0a 대응표) 페이지에서 기존 환불 조항 바로 뒤에 `<OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />`.
  - 메시지: `openStepTerms.*` 네 칸을 TASK-0a 가 정한 사전 위치(권고 `apps/web/i18n/legal/KR.ko.json`)에 둔다. ko 값은 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같다. 없는 로캘은 ko 로 물러선다.
- 명시적 제외 (non-goals): 기존 약관 본문과 다른 국가·언어 약관 문서의 문장 변경, 새 약관 링크, 약관 적용일 공지 규칙(payment-launch TASK-5), 결과·궁합 페이지·opengraph·서버 액션·`apps/web/app/api/open-step/**`·`apps/web/server/**`(열어보기 코드), 지침 대조와 배포 체크리스트(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch TASK-5 약관 페이지 테스트(기존 환불 조항이 그대로 있어야 한다, 테스트 계획 5절), 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 지침 대조(REQ-open-to-unlock-018)나 payment-launch TASK-5 의 최종 법률 문장이 바뀌면 화면 명세 표를 먼저 고치는 CR 을 거친다(UXDR-0002). 운영 배포(ADR-0003 2절 배포 순서 2)는 사람이 TASK-8 체크리스트대로 한다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸이 UXDR-0002 문구와 글자 그대로 같고 `getOpenStepTermsMessages('ko')`·`('xx')` 가 그 값이며, 렌더한 절이 `section` 안 `h2` 와 `p` 셋을 그 순서로 담는다.
- [ ] V2 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 환불 정책 slug·`ko` 로 렌더한 HTML 에서 기존 환불 조항 텍스트가 바뀌지 않았고 `ux.open_to_unlock.03.open_terms` 절이 그 조항보다 문서 순서상 뒤에 있음을, 다른 slug 에는 그 절이 없음을 확인하고 통과한다. payment-launch TASK-5 의 기존 약관 테스트가 기대값 변경 없이 통과한다.
- [ ] V3 [device]: device_manual TC-open-to-unlock-028 이 열 페이지 URL(운영 도메인의 `ko` 환불 정책 slug 경로)을 PR 본문에 적고, 로컬 `next dev` 에서 같은 경로를 열어 절 제목과 세 문장이 보이는 화면 캡처를 PR 에 붙인다. 운영 배포본 서명은 열어보기 단계 운영 배포 뒤 사람이 한다(테스트 계획 N절 6).
- [ ] V4 [static]: `git diff --name-only main` 에 `apps/web/app/[locale]/result/**`·`apps/web/app/[locale]/match/**`·`apps/web/app/actions.ts`·`apps/web/app/api/**`·`apps/web/server/**` 가 없다. 이 task 의 머지 커밋이 ADR-0003 2절 배포 순서 2 의 "약관 절만 담은 배포" 로 쓸 수 있다는 확인이고, 머지 커밋 sha 를 PR 본문 끝에 적어 TASK-8 체크리스트가 가리킬 수 있게 한다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 둘째 문장 끝 구절("문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다")은 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞추려고 둔 것이라 빼지 않는다.
- 약관이 먼저 나가는 기간에는 이 절이 아직 운영에 없는 열어보기 단계를 적는다(UX-open-to-unlock-03 N절, ADR-0003 2절). 그 기간을 줄이는 일은 배포 순서 2 와 4 를 같은 날 연달아 내는 운영 몫이다(TASK-8).
- 2026-10-12 재계획: ADR-0003 이 약관 절을 열어보기 코드보다 먼저 따로 배포하도록 바꿔 선행에서 TASK-3 을 빼고 TASK-2 가 이 task 를 기다리게 했다. 메시지 사전 파일이 TASK-3(`i18n/<locale>/ui.json`)과 다르고 `components/open-step/` 안에서도 다른 파일이라 같은 파일 충돌은 없다. V4 를 더했다.
