<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-7
deps: [TASK-0m, TASK-4, TASK-6]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-global-launch-002, REQ-global-launch-008, UX-global-launch-02, UX-global-launch-03]
tested-by: [TC-global-launch-002, TC-global-launch-003, TC-global-launch-016, TC-global-launch-017, TC-global-launch-045]
decided-by: [ADR-0014, UXDR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-7-63886ee5ccab
---

# TASK-7: 무료 결과·궁합 문장과 리포트 원천·읽기 함수·열어보기 요청이 끝 인자 locale 을 받아 영어 화면에서 영어 문장과 영어 열어보기 단계를 낸다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0014 2절 「리포트 자리와 결제 화면 문구」(리포트 자리 쪽)·「리포트·궁합 유료 항목·무료 결과 문장」과 6절 `messages.ts` `OPEN_STEP_MESSAGES_EN`·원천과 읽기 함수의 `locale?`·`openReport`·`open/route.ts`·`OpenStepReport`·`free-result-locale`(원문 `context/TASK-6.md`), UX-global-launch-02·03 `default`·`locked`·`opened`·`open-error`·`invite`(brief.md 5.2·5.3). REQ-global-launch-002·008.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 영어 화면에서 만든 개인 결과·궁합이 영어 문장이고, 결제 확인된 리포트가 영어 목차·안내·고지·`Open report` 를 보인 뒤 누르면 같은 자리에 영어 본문을 연다. 기존 호출은 인자 없이 ko 로 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/open-step/{report-content-source,match-paid-items-source,report-content,report-view,open-report}.ts`: 끝 인자 `locale: AppLocale = 'ko'`. 열람 시각 판정은 로케일을 보지 않는다.
  - `apps/web/app/api/open-step/open/route.ts`: 요청 본문 `locale?`(없거나 켜진 로케일이 아니면 `'ko'`). `apps/web/components/open-step/OpenStepReport.tsx`: `locale?` 를 요청 본문에 싣는다.
  - `apps/web/components/open-step/messages.ts`: `OPEN_STEP_MESSAGES_EN`(UX-global-launch-02 3절 값), `getOpenStepMessages('en')`·`getMatchPaidItemsLabels('en')`. 사전 자리는 Source 실제 배치(지금 `apps/web/i18n/open-step.json`, `context/TASK-0a.md` 4절)를 따르고 키 이름(`openStep.*`)은 그대로 둔다. TASK-6 의 키 짝 판정(`apps/web/i18n/<locale>/`)이 이 사전을 보지 않으면 PR 본문에 그 사실과 en 값 자리를 적는다.
  - 무료 결과·궁합 문장을 만드는 기존 함수(경로는 TASK-0a 대응표)가 끝 인자 `locale?` 를 받는다. 영어 문장 원천이 있으면 쓰고 없는 자리는 영어 문장을 만들어 모델 검수 대상 목록(TASK-11 체크리스트)에 올릴 파일 목록을 PR 본문에 적는다. 접속 나라는 받지 않는다.
  - 결과·궁합·초대 페이지가 화면 로케일을 원천·`OpenStepReport` 에 넘긴다. 무료 결과·궁합 컨테이너와 초대 폼 기존 요소에 `data-ux-key`(`02.free_result`·`03.free_match`·`03.partner_*`·`02.page_loading`·`02.result_error`·`03.page_loading`)를 단다.
  - 시험 진입점 `createFreeResultForTest`·`createMatchForTest`·`invitePageElement` 와 `localePageElement` 의 `result`·`invite`·`match` 갈래 몸체.
- 명시적 제외 (non-goals): 유료 상품 안내 자리(TASK-9), 결제 화면(TASK-10), 약관(TASK-8), 열람·환불 판정 규칙 변경(PRD 5절). opengraph 이미지에 한글이 박혀 있으면 바꾸지 않고 PR 본문에 알린다(ADR-0014 N절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 인수 테스트와 `apps/web/server/open-step/__tests__/*` 가 고침 없이 green(인자 없이 ko), 국내 판 열어보기 요청 본문(locale 없음)의 처리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(`report-view.ts` 와 `ReportArea.tsx` 를 함께 고친다. `unconfirmed` 갈래 제목이 이 task 의 `locale`), TASK-6(`AppLocale`·`isLocaleEnabled`·en 사전)
- 외부 자원·결정: 영어 리포트·무료 결과 문장 원천이 없고 만들 분량이 1주를 넘으면(ADR-0014 3절 리스크) 이 task 를 blocked 로 두고 문장 작성 task 를 나누는 재계획으로 돌린다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/global-launch integration_test/acceptance/global-launch -t "TC-global-launch-(016|017)"` 이 통과한다(en 리포트 자리 넷과 한글 0·`OPEN_STEP_MESSAGES_EN` 같음·원천이 `'en'` 으로 불림, 누르면 요청 본문 `locale: 'en'`·같은 자리 영어 본문·열람 시각).
- [ ] V2 [integration]: 같은 명령으로 TC-global-launch-002·003·045 를 돌린 결과 표가 PR 본문에 있고, 무료 결과·궁합 컨테이너 Key·경로·결과 문장 부분과 TC-045 의 en 제목 한글 0 은 통과한다. 페이지 전체 한글 0 단언은 유료 상품 안내 자리(TASK-9)가 끝나야 green 이라 그 단언만 실패로 남을 수 있다.
- [ ] V3 [static]: `rg -n "locale" apps/web/server/open-step/report-view.ts apps/web/server/open-step/open-report.ts` 와 각 원천의 시그니처가 6절대로 끝 선택 인자이고 기본값 `'ko'` 다. open-to-unlock 인수 테스트(`test/acceptance/open-to-unlock`·`integration_test/acceptance/open-to-unlock`)가 고침 없이 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- 리포트 자리 en 문구의 정본은 UX-global-launch-02 3절 표다(UXDR-0013). 기존 영어 번역과 다르면 화면 명세 표 값을 쓰고 다름을 PR 본문에 적는다(모델 검수가 한쪽으로 맞춘다).

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #234 · head a6d12cd · tests: {"assigned": ["TC-global-launch-002", "TC-global-launch-003", "TC-global-launch-016", "TC-global-launch-017", "TC-global-launch-045"], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-002": {"run": 1, "skipped": 0}, "TC-global-launch-003": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run": 1, "skipped": 0}, "TC-… · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #234 · head 21955fa · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "bf31dfd6de7aa25da04e87b03701bba1b69e47ee5105e7afbff54e544cd6f347", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/cd237d4e6a46"], "survivors": ["TASK-global-launch-7|build-engineer… · 검증: sdlc_task_verify (2026-10-29)
