<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-10
status: todo
epic-key: open-to-unlock
task-id: TASK-7
deps: [TASK-0m, TASK-3]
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

# TASK-7: 약관·환불 정책 페이지의 기존 환불 조항 뒤에 열어보기와 환불 절 세 문장을 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-016, UX-open-to-unlock-03(brief.md 5.3), UXDR-0002 2절 약관 절 문구(brief.md 5.5). payment-launch TASK-5 약관 개정과의 겹침 정리(ADR-0003 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구매자는 환불 정책 페이지에서 열어보기를 누르는 때 제공이 시작되고 그 뒤 청약철회를 할 수 없다는 것, 열기 전 168시간 이내 문의로 전액 환불된다는 것(문의 시각 기준, 문의 뒤 열면 환불 안 됨), 열기 전에 목차를 보인다는 것을 읽는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/terms-messages.ts`·`OpenStepTermsSection.tsx`(ADR-0003 6절): Key `ux.open_to_unlock.03.open_terms`(`section`)·`.open_terms_heading`(`h2`)·`.clause_open_start`·`.clause_refund_window`·`.clause_toc_preview`(`p`).
  - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 환불 정책 slug(TASK-0a 대응표) 페이지에서 기존 환불 조항 바로 뒤에 `<OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />`.
  - 메시지: `openStepTerms.*` 네 칸을 TASK-0a 가 정한 사전 위치(권고 `apps/web/i18n/legal/KR.ko.json`)에 둔다. ko 값은 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 같다. 없는 로캘은 ko 로 물러선다.
- 명시적 제외 (non-goals): 기존 약관 본문과 다른 국가·언어 약관 문서의 문장 변경, 새 약관 링크, 약관 적용일 공지 규칙(payment-launch TASK-5), 지침 대조(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch TASK-5 약관 페이지 테스트(기존 환불 조항이 그대로 있어야 한다, 테스트 계획 5절), 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(메시지 사전 파일과 `apps/web/components/open-step/` 를 함께 고쳐 같은 파일 충돌을 피한다)
- 외부 자원·결정: 지침 대조(REQ-open-to-unlock-018)나 payment-launch TASK-5 의 최종 법률 문장이 바뀌면 화면 명세 표를 먼저 고치는 CR 을 거친다(UXDR-0002).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸이 UXDR-0002 문구와 글자 그대로 같고 `getOpenStepTermsMessages('ko')`·`('xx')` 가 그 값이며, 렌더한 절이 `section` 안 `h2` 와 `p` 셋을 그 순서로 담는다.
- [ ] V2 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 환불 정책 slug·`ko` 로 렌더한 HTML 에서 기존 환불 조항 텍스트가 바뀌지 않았고 `ux.open_to_unlock.03.open_terms` 절이 그 조항보다 문서 순서상 뒤에 있음을, 다른 slug 에는 그 절이 없음을 확인하고 통과한다. payment-launch TASK-5 의 기존 약관 테스트가 기대값 변경 없이 통과한다.
- [ ] V3 [device]: device_manual TC-open-to-unlock-028 이 열 페이지 URL(운영 도메인의 `ko` 환불 정책 slug 경로)을 PR 본문에 적고, 로컬 `next dev` 에서 같은 경로를 열어 절 제목과 세 문장이 보이는 화면 캡처를 PR 에 붙인다. 운영 배포본 서명은 배포 뒤 S5 에서 한다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 둘째 문장 끝 구절("문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다")은 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞추려고 둔 것이라 빼지 않는다.
