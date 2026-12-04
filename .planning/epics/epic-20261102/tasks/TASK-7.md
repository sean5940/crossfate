<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-7
deps: [TASK-0m, TASK-6]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261102-028, UX-epic-20261102-06]
tested-by: [TC-epic-20261102-035, TC-epic-20261102-039, TC-epic-20261102-040]
decided-by: [ADR-0024, UXDR-0019]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-2.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-7-aed59ead3db9
---

# TASK-7: 한국어·영어 개인정보처리방침 본문 끝에 Google Analytics 항목 한 절과 개정 시행일을 끼우고 보유 기간 문구를 GA4_DATA_RETENTION_MONTHS 상수에서 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0024 2.5(처리방침 GA4 항목)·2.6(보존 기간 14개월)과 6절의 `lib/analytics/settings.ts`·`components/legal/{PrivacyGa4Section.tsx,privacy-page-element.ts}`·처리방침 본문에 붙이는 자리(원문 사본 `context/TASK-2.md` 2.5·2.6·3절), UX-epic-20261102-06(`brief.md` 5.6, 문구 `context/TASK-1.md` 7절), UXDR-0019 의 06 행.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 배너의 처리방침 링크(`#google-analytics`)로 연 방문자가 한국어·영어 처리방침에서 GA4 항목 제목·개정 시행일과 처리 항목·처리 목적·보유 기간(14개월)·국외 이전(받는 자·나라·이전 항목·시기와 방법)·거부와 철회 방법, 「쿠키 설정 열기」 를 본다. 그 밖의 처리방침 본문은 이 에픽 전과 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/analytics/settings.ts`: `GA4_DATA_RETENTION_MONTHS = 14`, `PRIVACY_GA4_EFFECTIVE_DATE`(`YYYY-MM-DD`). 시행일 값은 이 절이 운영에 나가는 배포 날짜이고 배포 PR 에서 정한다(ADR-0024 2.5). 이 task 는 `YYYY-MM-DD` 꼴의 임시 날짜를 두고, 그 값이 배포 PR 에서 바뀔 값이라는 것을 PR 본문에 적는다(TASK-8 체크리스트가 그 바꿈을 배포 전 항목으로 둔다).
  - `apps/web/components/legal/PrivacyGa4Section.tsx`: ADR-0024 6절 Key 와 문서 순서(`section` > `h2#google-analytics[tabindex=-1]`(`scroll-margin-top`) → 개정 시행일 → `h3` 다섯과 문단, 국외 이전은 `dl` 과 `dd` 넷, 거부와 철회 방법 아래 `CookieSettingsButton uxKey='ux.epic_20261102.06.cookie_settings_link'`). `getPrivacyGa4Messages`·`formatEffectiveDate`(ko 「개정 시행일: <YYYY>년 <M>월 <D>일」, en 「Effective date of this revision: <Month> <D>, <YYYY>」)·`formatRetention`(`{months}` 를 상수로 채움).
  - `apps/web/i18n/<locale>/` 의 `privacyGa4.*`(ko·en 값은 `context/TASK-1.md` 7절 글자 그대로. 보유 기간 문구의 14 자리는 `{months}`).
  - 한국어·영어 처리방침 본문 파일(TASK-0a 대응표): 본문 끝(기존 시행일·부칙 줄이 있으면 그 앞)에 `<PrivacyGa4Section locale sectionNumber? />` 한 줄만 더한다. 기존 절 번호 꼴이 있으면 다음 번호를 `sectionNumber` 로 넘긴다.
  - `apps/web/components/legal/privacy-page-element.ts`: 운영 처리방침 route 가 렌더하는 페이지 전체를 i18n 제공자와 함께 감싼 요소(TASK-0a 가 둔 진입점을 이 페이지에 맞게 둔다).
- 명시적 제외 (non-goals): GA4 항목 밖 처리방침 본문 글자, 약관·환불 정책, 운영자 표기 같은 다른 정형 문서(PRD 5절), 배너·쿠키 설정 코드(TASK-6), GA4 속성 실제 설정(운영자, TASK-8 체크리스트), 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ADR-0020 처리방침 기존 시험(GA4 항목 밖 단언), seo-geo-aeo legal 페이지 메타·사이트맵, 약관·환불 정책 페이지 시험과 TC-epic-20261102-018 골든.

## 3. 의존성

- 선행 task: TASK-0m, TASK-6(`CookieSettingsButton`·`getConsentMessages`·`privacyGa4Href` 를 import 하고 TC-epic-20261102-035 가 배너·거두기 코드를 쓴다)
- 외부 자원·결정: 처리방침 route·본문 파일·절 번호 꼴·시행일 줄 자리·slug 는 TASK-0a 대응표. 개정 시행일 값은 배포 PR 에서 정한다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-039(ko·en 마다 `06.ga4_section` 하나, `h2#google-analytics[tabindex=-1]`, 개정 시행일 = `formatEffectiveDate(PRIVACY_GA4_EFFECTIVE_DATE, …)`, 다섯 항목과 `h3`, `dl`·`dd` 넷, 거부와 철회 방법의 쿠키 설정 안내와 버튼, 형식 함수 예시 두 값, ko·en 글이 다름)의 테스트가 모두 통과한다.
- [ ] V2 [golden]: `corepack pnpm test test/acceptance/epic-20261102` 에서 TC-epic-20261102-040(로케일마다 `06.ga4_section` 을 지운 본문 = 골든 `privacy-page.<locale>.json`, `GA4_DATA_RETENTION_MONTHS` 14 와 `formatRetention` 이 상수에서 나옴)의 테스트가 모두 통과한다.
- [ ] V3 [widget]: 같은 실행에서 TC-epic-20261102-035(쿠키 설정 → 거부로 `_ga` 셋 지움·`denied`·`ga-disable`, 거부 뒤 수집 0, 포커스가 쿠키 설정으로 돌아옴, 결제 화면 쿠키 설정이 `pay_button` 뒤, 처리방침 `06.cookie_settings_link` 가 배너를 엶)의 테스트가 모두 통과한다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. `git diff origin/epic/epic-20261102...HEAD` 에서 처리방침 본문 파일의 바뀐 줄이 `PrivacyGa4Section` 을 끼우는 줄(과 그 import)뿐이다. `rg -n "14" apps/web/i18n/*/privacyGa4*` 가 0줄이다(보유 기간 숫자가 문구 파일에 직접 적히지 않았다. 문구 파일 이름은 실제 배치를 따른다).
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(ADR-0020 처리방침 시험 포함).

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- risk high: 법정 고지 문서(개인정보처리방침)를 바꾼다. 문구는 UX-epic-20261102-06 3절 정본 그대로 옮기고 새로 쓰지 않는다.
- 보유 기간 문구와 GA4 속성 실제 보존 기간의 대조는 ADR-0025 배포 전 확인 1·3(TASK-8 체크리스트)이 맡는다.

### blocked 사유 (2026-11-03)

멈춘 이유: 워커가 구현을 끝냈는데 QA 소유 시험이 낡았거나 테스트 계획과 달라 그 시험을 고쳐야 통과한다고 멈췄다 (`needs_test_fix`)
재개 조건: QA 시험 수정 task 의 PR 이 에픽 브랜치에 머지되면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있으면 시험을 에픽 브랜치에서 고친 뒤 in_progress 로 돌려 task_verify 로 다시 검증한다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현은 끝났고 QA 소유 시험 TC-039 의 대소문자 단언만 고치면 됨 · 세션 ce5b9abd-c7d2-4476-83b9-10d8cc061932 · 기록: ultra_run_one (2026-11-03)

### 시험 수정 요청 (2026-11-03)

pipeline.yaml `test_fix` 가 off 라 QA 시험 수정 task 를 만들지 않았다. 사람이 시험을 에픽 브랜치에서 고친 뒤 in_progress 로 돌려 task_verify 로 다시 검증한다(`sdlc config set test_fix auto` 로 켠다).
