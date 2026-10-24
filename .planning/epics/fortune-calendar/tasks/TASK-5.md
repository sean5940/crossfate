<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-5
deps: [TASK-0m, TASK-4]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-fortune-calendar-014, REQ-fortune-calendar-021, UX-fortune-calendar-01, UX-fortune-calendar-03]
tested-by: [TC-fortune-calendar-018]
decided-by: [ADR-0006, UXDR-0005, UXDR-0006]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-5-233927b4b8ce
---

# TASK-5: 상세 자리·이번 주 영역·올해 영역의 공용 컴포넌트와 한국어 문구를 화면 명세대로 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-014·021(열기 전 상태와 열어보기를 open-to-unlock 과 같은 전환으로), UX-fortune-calendar-01·03 의 영역과 상세 자리 조각. ADR-0006 2절 컴포넌트·문구, UXDR-0005(배치·지난 기간·결제 확인 문구), UXDR-0006(고지 대상).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 네 화면(01·03·07·09)이 사지 않은 표시·열기 전 표시와 열어보기·결제 확인 문구·본문 조각을 같은 컴포넌트로 그리고, 열어보기는 누르는 순간 진행 중이 되어 요청을 한 번만 보내며, 실패·오프라인 문구 뒤 다시 누를 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/fortune-calendar/ux-key.ts`(`fcKey`·`deepScreenOf`·`checkoutScreenOf`·`openNoticeElement`), `period-open-state.ts`(`periodOpenReducer`), `messages.ts`(`WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`YEAR_MATCH_TITLE_KO`·`periodDeepMessagesKo`. `periodCheckoutMessagesKo` 는 TASK-7).
  - 컴포넌트: `PaidNotice`·`NotBoughtBlock`·`PreOpenBlock`·`DeepBody`·`PeriodDeepArea`·`PastPeriodList`·`WeekArea`·`YearArea`·`YearMatchLine`. Key·문서 순서·`role`·`aria-*`·초점 이동은 ADR-0006 6절 주석과 `context/TASK-5.md` 의 01·03 4절 Key 표를 따른다. 문구는 `context/TASK-5.md` 의 01·03·07·09 3절 표와 글자 그대로 같다.
- 명시적 제외 (non-goals): 페이지에 붙이기(TASK-6·8), 결제 화면 블록(TASK-7), 그룹 화면 컴포넌트(TASK-14), i18n 사전 키(새 콘텐츠는 한국어만, ADR-0006 2절 문구).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 의 `components/open-step/**` 컴포넌트와 그 `ux.open_to_unlock.*` Key(이 task 는 그것을 바꾸지 않고 같은 전환을 따로 둔다).

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(`PeriodDeepView`·`PeriodDeepBody` 타입과 열어보기 응답 꼴)
- 외부 자원·결정: 화면 명세 3절 표와 UXDR 문장이 다르면 화면 명세가 정본이다(테스트 계획 N절 9). 그런 자리를 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-018 이 통과한다. 세 상품에서 화면 번호·고지 Key(`anyone_opens_notice`·`open_notice`)가 맞고, 누르는 순간 `disabled`·`aria-busy="true"`·`open_progress`, 지연 중 세 번 더 눌러도 `fetch` 1회, 성공 뒤 첫 `section_title` 초점, 500·reject 의 `open_error` 문구가 서로 다르고 자동 재전송이 없다.
- [ ] V2 [static]: 새 비인수 단위 테스트가 `messages.ts` 의 칸마다 `context/TASK-5.md` 01·03·07·09 3절 표의 문구(틀 자리는 예시 값으로 채워)와 글자 그대로 같음을 확인하고 통과한다. 대조한 칸 목록을 PR 본문에 싣는다.
- [ ] V3 [static]: 새 비인수 단위 테스트가 이 task 의 컴포넌트를 각 상태로 렌더했을 때 나오는 `data-ux-key` 값 전부가 `context/TASK-5.md` 의 01·03·07·09 Key 표 안에 있음과, `NotBoughtBlock`·`PreOpenBlock` 의 문서 순서가 ADR-0006 2절 컴포넌트 부연(`deep_title` → `deep_intro` → `contents` → `buy_button`, `deep_title` → (`paid_notice`) → `toc_heading` → `toc` → `pre_open_notice` → 고지 → `open_button` → (`open_error`))과 같음을 확인하고 통과한다.
- [ ] V4 [static]: `rg -n "useTranslations|next-intl|i18n" apps/web/components/fortune-calendar --glob '!**/*.test.*'` 출력이 0줄이다(클라이언트 컴포넌트는 i18n 제공자에 기대지 않는다, ADR-0006 2절 문구).
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `PaidNotice` 는 그린 뒤 `history.replaceState` 로 주소에서 `paid` 인자만 걷는다. 스크립트가 막힌 브라우저는 다시 열어도 문구를 본다(ADR-0006 3절 Negative).
- UX-fortune-calendar-07·09 의 상세 자리는 이 task 의 `PreOpenBlock`·`NotBoughtBlock`·`PaidNotice` 를 쓰고 그룹 쪽 묶음은 TASK-14 다.
