<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-24
last-reviewed: 2026-10-24
status: active
epic-key: fortune-calendar
task-id: TASK-6
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-6.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-6 한국어 궁합 페이지 맨 앞에 이번 주 영역·이번 주 상세 자리·지난 주 목록을 6축 점수 바로 앞에 그해 궁합 문장을 조립한다

## 판정 요약

- 만드는 것: `apps/web/app/[locale]/match/[id]/page.tsx` 한 곳에 TASK-4 의 `getMatchWeekView` 와 TASK-5 의 컴포넌트를 붙인다. 한국어이면서 `week` 단계가 열렸을 때만 `main` 의 첫 자식으로 `WeekArea` → 이번 주 `PeriodDeepArea` → `PastPeriodList` → (고른 주) `PeriodDeepArea` 를 둔다. 그해 궁합 문장(`YearMatchLine`)은 6축 점수 구획 바로 앞 형제로 둔다. 다른 로캘이나 닫힌 단계는 지금 렌더 그대로다. 곁다리로 `PeriodDeepArea` 의 `messages` 타입을 좁히고 새 시험 둘(페이지 게이트·공유 이미지 격리)을 둔다.
- 지금 판정할 것: 아래 J1~J8. 모두 화면 명세와 ADR 이 비워 둔 곳을 가장 관습적인 쪽으로 정한 것이다. task V 문구와 어긋나는 것은 J8 하나(V4 시험의 게이트 이름)다.
  - J1. 이번 주 영역은 `main` 의 첫 자식이다. 기존 헤더(영문 안내줄과 `A x B` 제목)보다 위다. 인수 시험 TC-fortune-calendar-003 이 `main.firstElementChild`(헤더의 첫 `p`)의 글자를 "기존 첫 블록"으로 잡고 `week_area`·`deep_area` 가 그보다 앞이라고 단언한다(`support/b08-week-deep.ts` 의 `firstBlockText`·`followsInDocument`). 화면 명세 01 도 "문서 순서에서 기존 궁합 내용보다 앞"이다. 헤더 뒤에 두는 안은 시험을 깨므로 뺐다.
  - J2. 그해 궁합 문장의 자리는 분기마다 다르다. "6축 점수"가 그려지는 곳이 넷이기 때문이다. (a) 연 뒤 구매는 `ReportArea` 바로 앞이다. 그 안 첫 요소가 `match_paid_items` 점수 구획이다. TC-fortune-calendar-057 이 `year_match` 뿌리의 `nextElementSibling` 을 6축 점수로 읽는다. (b) 열기 전 구매도 `ReportArea` 바로 앞이다. 6축 점수는 아직 응답에 없고 그 자리가 열기 전 표시다. (c) 무료 기간 기록(legacy)은 `MatchReportView` 바로 앞이다. 그 섹션 안의 첫 카드 묶음이 6축이다. (d) 구매 전(locked)은 6축 점수가 응답에 없으므로 점수가 들어올 `Paywall` 바로 앞이다. 화면 명세 01 은 "6축 점수 바로 위"만 적어 (b)·(d) 를 말하지 않는다.
  - J3. `buyHref` 는 TASK-7 이 여는 결제 화면 주소다. 그 화면은 아직 없다. 임시로 `localePath(locale, "/match/<id>/checkout?product=week-deep")` 꼴을 페이지 안 상수 한 줄로 둔다. 인수 시험은 `buy_button` 의 존재만 본다(`week-buy-state`·`week-free-line` 에 `href` 단언이 없다). TASK-7 이 주소를 정하면 그 한 줄만 바꾼다.
  - J4. `PeriodDeepArea` 는 `"use client"` 인데 `periodDeepMessagesKo` 결과에는 함수(`pastItem`)가 있다. 서버 페이지가 이 객체를 그대로 넘기면 Next 가 "함수를 클라이언트 컴포넌트에 넘길 수 없다"며 던진다. 인수 시험은 `renderToString` 이라 이것을 못 잡는다. 페이지에서 `pastItem` 을 떼어 넘기고 `PeriodDeepAreaProps.messages` 타입을 `Omit<PeriodDeepMessages, "pastItem">` 로 넓힌다. 기존 호출은 그대로 대입된다.
  - J5. `searchParams` 는 선택 인자이고 값이 문자열이 아니면(배열·없음) 없는 것으로 본다. 기존 open-to-unlock 시험이 `page.default({ params })` 만 부르기 때문이다(`open-to-unlock/support/page-env.ts:182`). Next 16 은 `searchParams` 가 Promise 다(`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`).
  - J6. `getMatchWeekView` 가 `null` 을 내면(짝 출처가 궁합을 못 찾음) 새 자리를 그리지 않고 지금 렌더 그대로 둔다. 페이지는 이미 `getMatch`·`getReading` 으로 궁합을 확인했다. 그래서 이 경우는 저장소 어긋남이다. 404 로 바꾸면 기존 궁합 내용까지 잃는다.
  - J7. 결제 확인 문구(`showPaidNotice`)는 `view.paid.week` 가 그 자리의 `periodKey` 와 같을 때만 켠다. `parsePaidMarker` 는 아직 TASK-7 의 스텁(항상 null)이라 지금은 켜지는 경우가 없다. 배선만 하고 시험은 TASK-7 몫이다(`period-return-notice`). 열람 기록(`recordWeeklyView`)은 TASK-9 몫이라 부르지 않는다.
  - J8. task 의 V4 는 `[static]` 이다. 새 시험 중 `vi.spyOn(getMatchWeekView)` 시험은 페이지를 메모리 저장소로 렌더하므로 매핑에는 `integration` 으로 적었다. 같은 V4 의 `rg` 줄은 `static` 행으로 나눠 적었다.
- 남은 위험: (1) 무료 기간 기록(legacy) 분기의 그해 문장 위치는 인수 시험이 없다. TC-057 은 연 뒤 구매만 본다. 이 계획의 시험은 locked 분기까지만 자리를 확인하고 legacy 는 코드 읽기로만 확인한다. (2) 새 페이지 시험이 acceptance `support/` 의 module mock 묶음에 기댄다. 지원 파일 모양이 바뀌면 같이 고친다. (3) 페이지 정적 import 가 늘어(`release`·`now-source`·`match-week-view`) 기존 open-to-unlock 시험의 모듈 로딩이 깨질 수 있다. `server-only` 는 그 시험들이 이미 막아 두었다. 깨지면 B1 에서 드러난다. (4) 화면에 붙은 모습(여백·색·375·768·1440 폭)은 사람 눈으로 봐야 한다. 이 에픽의 자동 게이트는 Key·순서·문자열만 본다. 시안 캡처(`UX-fortune-calendar-01.*.png`)는 Product 저장소에 있어 이 worktree 에서 읽지 못했다. (5) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task 의 `- [ ] V1 [integration]:` 형식을 파서가 못 읽는다(TASK-5 와 같은 이유). 판정을 안 한 것이라 통과로 세지 않고 V1~V5 누락과 게이트 값(다섯 값만 사용)을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 선행 코드는 머지돼 있다. `getMatchWeekView(matchId, now, query?, deps?)`(`match-week-view.ts`)와 TASK-5 의 `WeekArea`·`PeriodDeepArea`·`PastPeriodList`·`YearMatchLine`·`periodDeepMessagesKo`·`WEEK_AREA_MESSAGES_KO` 를 읽어 확인했다. 단계 표지 `isPhaseReleased`(`release.ts`)와 기준 시각 `getNow`(`now-source.ts`)도 같다.
- A2: 컨테이너 대안은 셋이다. (a) 라우트(`/match/<id>/week`) (b) 모달·바텀시트 (c) 같은 페이지 안 요소. (a)는 brief 01 의 "같은 궁합 페이지가 그 주를 가리켜 다시 렌더"와 어긋나 뺐다. (b)는 목차와 고지를 읽던 맥락을 끊고 초점 복귀 규칙을 늘려 뺐다. (c)를 택한다. 지난 주 고르기는 같은 페이지의 `?week=` 이동이다(`PastPeriodList` 항목이 `<a href>`). 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: 기준 시각은 요청마다 `getNow()` 한 번이다. 그 값을 `getMatchWeekView` 에만 넘긴다(Notes). 기존 `computeAll(a.input)` 의 기본 시계는 건드리지 않는다.
- A4: 판정 순서는 `isKoreanLocale(locale)` → `isPhaseReleased("week")` → `getNow()` → `getMatchWeekView` 다. 앞 둘 중 하나가 거짓이면 뒤는 부르지 않는다(V4).
- A5: 지난 주 목록 항목은 `{ periodKey: key, label: messages.pastItem(key), href: \`${localePath(locale, "/match/<id>")}?week=<key>\` }` 다. 인수 시험(TC-010)이 링크에 `/match/<id>?week=<주>` 가 들고 고른 항목에 `aria-current="true"` 가 붙기를 요구한다.
- A6: 이번 주 자리는 `periodDeepMessagesKo("week-deep", view.current.periodKey, true)` 를 쓴다. 고른 지난 주 자리는 `periodDeepMessagesKo("week-deep", view.selected.periodKey, false)` 다. 제목은 `이번 주 상세` 와 `<M>월 <D>일 주 상세` 가 된다. 두 `PeriodDeepArea` 에 `key={view.…periodKey}` 를 준다(TASK-5 Notes).
- A7: 코드 규칙을 따른다. import 경로에 `.js` 를 붙이지 않는다. 서버 코드는 `node:fs`·`node:crypto` 를 쓰지 않는다. 페이지의 `robots: { index: false, follow: false }` 메타는 그대로 둔다. 저장소 인터페이스와 구현은 건드리지 않는다.

## 2. 영향 파일

모든 경로는 worktree(`.worktrees/wt-fortune-calendar-TASK-6`) 안에서 Read 로 실재를 확인했다. `isPhaseReleased` 는 qmd lex 질의가 빈 결과를 내서 `context/TASK-0a.md` 6절 좌표를 따라 Read 로 찾았다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | `searchParams` 인자와 게이트(한국어 + `week` 단계)와 뷰 호출을 더하고 새 자리 4조각과 그해 문장을 세 분기에 배치 | read |
| `apps/web/components/fortune-calendar/PeriodDeepArea.tsx` | 수정 | `messages` 타입을 `Omit<PeriodDeepMessages, "pastItem">` 로 넓힘(J4). 본문 동작은 그대로 | read |
| `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 신규 | 게이트 순서·요청당 `getNow` 1회·`searchParams` 없음과 배열 허용·클라이언트 props 에 함수 없음·locked 분기 그해 문장 자리(V4) | read |
| `apps/web/server/fortune-calendar/opengraph-isolation.test.ts` | 신규 | `match/[id]/opengraph-image.tsx` 소스에 `fortune-calendar` 낱말이 0줄임을 읽어 센다(V4 static) | read |

읽기만 하는 파일 (수정 금지):

- `apps/web/server/fortune-calendar/` 의 `match-week-view.ts`·`release.ts`·`now-source.ts`·`kst-period.ts`·`products.ts`(`parsePaidMarker` 스텁 포함)·`period-deep-view.ts`
- `apps/web/components/fortune-calendar/` 의 `WeekArea.tsx`·`PastPeriodList.tsx`·`YearMatchLine.tsx`·`messages.ts`·`ux-key.ts`
- `apps/web/components/open-step/` 의 `ReportArea.tsx`·`MatchPaidItemsView.tsx`·`OpenedReport.tsx`, 그리고 `apps/web/components/PremiumReports.tsx`(`MatchReportView`)
- 인수 시험: `integration_test/acceptance/fortune-calendar/` 의 `week-free-line`·`week-buy-state`·`week-open-sessions`·`week-past-weeks`·`week-purchase-scope`·`week-restart-stores`·`week-pre-open-refund`·`lotto-stable`·`next-change-notice`·`year-match-line` 시험과 `support/` 의 `b07-page`·`b08-week-deep`·`b09-week-page`·`module-mocks`·`render`·`observe`
- `integration_test/acceptance/open-to-unlock/support/page-env.ts`

**손대지 말 것**

- `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`: 바꾸지 않는다. 이 에픽 본문 함수를 import 하지 않는다.
- `**/acceptance/**` 인수 시험 전부(읽기 전용)
- match-deep 자리: `getReportView("match-deep", id)`·`matchPageMode`·`ReportArea`·`Paywall`·`MatchReportView` 의 호출과 props 를 바꾸지 않는다. 새 코드는 그 앞뒤에 형제를 끼울 뿐이다.
- 기존 `unlockReport` 흐름과 `apps/web/server/**`(TASK-3·4·7 소관)과 `apps/web/components/open-step/**`
- TC-fortune-calendar-025·050 골든: 단계가 닫힌 렌더는 이 에픽 전과 글자까지 같아야 한다. B1 에서 닫힘 렌더의 `main` 이 여전히 헤더로 시작하는지로 지킨다.

## 3. Commit 로드맵

배치마다 검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 하나다. 게이트와 테스트는 이 래퍼로만 돌린다. 테스트 러너를 직접 부르지 않고 래퍼에 파이프·리다이렉트·서브셸을 붙이지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 말고 자가검증 기록과 보고서에 옮긴다. 인수 시험 V1~V3 는 CIC-0002 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 를 맨 명령으로 돌려 확인한다. 이 명령도 감싸지 않는다. 새 시험은 TDD 로 쓴다. 시험을 먼저 쓰고 red 를 확인한 뒤 구현한다. 착수 전에 래퍼를 한 번 돌려 기존 궁합 페이지 시험의 통과 수를 자가검증 기록에 적어 둔다(V5 비교 기준).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 한국어 궁합 페이지 맨 앞 이번 주 영역·상세 자리·지난 주 목록 | `apps/web/app/[locale]/match/[id]/page.tsx` / `apps/web/components/fortune-calendar/PeriodDeepArea.tsx` / `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 판정 순서(로캘 → 단계 → `getNow` → 뷰)와 null 빈값(`searchParams` 없음·배열)을 새로 쓰므로 새 시험 `match-page-week-gate.test.ts` 가 이 batch 에서 생긴다. 시험 먼저 red. 인수 TC-001·003·007·008·009·010·011·013·016·048 이 통과한다. 래퍼 + 맨 명령 CIC-0002 |
| 2 | 6축 점수 바로 앞 그해 궁합 문장 | `apps/web/app/[locale]/match/[id]/page.tsx` / `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 화면 동작 판정(분기별 자리)을 새로 쓰므로 같은 시험 파일에 케이스를 더한다. locked 분기에서 `YearMatchLine` 의 다음 형제가 `Paywall` 인 케이스를 먼저 red 로 둔다. 인수 TC-057 통과. 래퍼 + 맨 명령 CIC-0002 |
| 3 | 공유 이미지 격리 확인과 전체 게이트 | `apps/web/server/fortune-calendar/opengraph-isolation.test.ts` | `opengraph-image.tsx` 소스를 읽어 `fortune-calendar` 일치 0줄을 단언한다. 지금 값이 이미 0 이라 처음부터 green 이다. 낱말을 임시로 넣어 red 가 되는지 한 번 보고 되돌린다. 마지막으로 래퍼 전체와 맨 명령 CIC-0002 를 다시 돌려 V1~V5 를 닫는다 |

### 구현 요약 (워커가 따를 모양)

`page.tsx` 변경은 아래뿐이다. 기존 줄은 지우지 않는다.

- 타입: `Params` 에 `searchParams?: Promise<Record<string, string | string[] | undefined>>` 를 더한다. `generateMetadata` 는 `params` 만 쓰므로 그대로 둔다.
- 쿼리: `const query = await props.searchParams` 로 받고 `week`·`paid` 가 `typeof === "string"` 일 때만 값으로 넘긴다(J5).
- 게이트(A4): 한국어이고 `isPhaseReleased("week")` 이면 `const now = getNow()` 후 `await getMatchWeekView(id, now, { week, paid })` 를 부른다. 아니면 `weekView = null` 이다. 이 호출은 `notFound()` 판정 뒤에 둔다.
- 조각 `weekBlock`(`weekView !== null` 일 때만):
  1. `<WeekArea view={weekView} messages={WEEK_AREA_MESSAGES_KO} />`
  2. `<PeriodDeepArea key={weekView.current.periodKey} view={weekView.current} messages={deepMessages} buyHref={buyHref} showPaidNotice={J7 조건} />`
  3. `<PastPeriodList screen="01" heading={pastHeading} items={items} selected={weekView.selected?.periodKey} />` 항목이 없으면 컴포넌트가 null 을 낸다.
  4. `weekView.selected !== null` 이면 고른 주의 `<PeriodDeepArea key={weekView.selected.periodKey} … />` 를 하나 더 둔다.
  - 네 조각은 래퍼 요소 없이 조각(`<>`)으로 묶는다. `main.firstElementChild` 가 `week_area` 여야 한다(J1).
- `main` 두 곳(locked 반환과 기본 반환)에서 `{weekBlock}` 을 `{header}` 앞에 둔다.
- `pastItem` 떼기(J4): `const { pastItem, ...deepMessages } = periodDeepMessagesKo(...)` 로 풀어 `deepMessages` 만 넘긴다. `pastItem` 은 서버에서 목록 라벨을 만들 때 쓴다.
- B2: `weekView !== null` 일 때 `<YearMatchLine year={weekView.yearMatch.year} line={weekView.yearMatch.line} />` 를 J2 의 자리에 둔다. `reportView.kind !== "unchanged"` 분기 안에서는 조각 `<>` 의 형제로 끼운다. 기존 삼항 구조는 건드리지 않는다.

### 디자인/UI 명세

컴포넌트 모양은 TASK-5 가 정했다(`impl/TASK-5.md` 디자인/UI 명세). 이 task 는 페이지의 배치·순서·조건만 정한다. brief 「5.1 UX-fortune-calendar-01」의 상태 `default`·`locked`·`opened`·`history`·`한국어가 아닌 화면`과 대조했다. `loading`·`error`·`offline` 은 `PreOpenBlock` 이 그리고 이 task 에서 새로 생기는 것이 없다. `empty` 는 `na:` 다.

| 순서(`main` 안) | 요소 | Key(`ux.fortune_calendar.01.`) | 그리는 조건 | brief 대조 |
|---|---|---|---|---|
| 1 | 이번 주 영역 `WeekArea` | `week_area` > `week_title`·`week_range`·`weekly_line`·`next_change_notice`·`home_screen_notice` | 한국어 + `week` 단계 | default 의 순서 그대로. 다음 월요일 날짜는 `nextChange` |
| 2 | 이번 주 상세 자리 `PeriodDeepArea`(current) | `deep_area` > `deep_title` 과 상태별 조각 | 위와 같음 | not_bought·pre_open·opened 는 `view.current.kind` 가 정한다. 구매 버튼은 not_bought 에만 |
| 3 | 지난 주 목록 `PastPeriodList` | `past_weeks` > `past_weeks_heading`·`past_week_item` | 산 지난 주가 있을 때만(없으면 null) | history 의 "이번 주 상세 자리 아래". 최근 주부터의 순서는 `listBoughtPastPeriods` 를 따른다 |
| 4 | 고른 지난 주 자리 `PeriodDeepArea`(selected) | `deep_area`(같은 Key) > `deep_title`(`<M>월 <D>일 주 상세`) | `?week=` 가 산 지난 주일 때 | history 의 "목록 바로 아래". 위쪽 자리는 고르기 전과 같다 |
| 5 | 기존 헤더 | (기존) | 항상 | 순서만 아래로 밀린다 |
| 6 | 기존 궁합 내용 | (기존) | 항상 | 변경 없음 |
| 7 | 그해 궁합 `YearMatchLine` | `year_match_title`(`<올해>년 두 사람`)·`year_match_line` | 위와 같음. 결제와 상관없음 | 6축 점수 구획 바로 앞 형제(J2) |
| 8 | 6축 점수 구획(기존) | (기존) | 기존대로 | 변경 없음(TC-057 이 outerHTML 로 확인) |

한국어가 아니거나 `week` 단계가 닫히면 1~4·7 이 없고 기존 렌더와 글자까지 같다. 접근성·크기·초점은 TASK-5 컴포넌트 규칙을 따른다. 페이지는 새 `aria`·`role` 을 더하지 않는다.

## 4. 검증 매핑

task V 원문을 옮긴 마지막 열은 원문 인용이라 쉼표 규칙에서 뺀다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 맨 명령 CIC-0002. TC-001(월요일 0시 KST 경계)·TC-003(맨 앞 무료 한 줄. `week_area`·`deep_area` 가 기존 첫 블록보다 앞)·TC-048(`nextChange`)이 통과 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-001·003·048·057 이 통과한다. 이번 주 영역이 기존 궁합 내용의 첫 블록보다 앞이고, 한 줄 운세가 함수 값과 같으며, 다음 월요일 안내 날짜가 맞고, 그해 문장이 6축 점수 바로 앞이며 6축 점수 outerHTML 과 match-deep 본문이 두 해와 단계 닫힌 렌더에서 같다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 2 | integration | 같은 명령. TC-057(그해 문장이 해마다 그해 값. `year_match` 뿌리의 다음 형제 outerHTML 이 두 해와 단계 닫힘에서 같음) | V1 문구는 위 V1 행과 같다 |
| V2 | 1 | integration | 같은 명령. TC-007(산 주 구매 버튼 없음·환불 뒤 다시 보임)·TC-009(세션 P·O 의 같은 상세 문자열)·TC-010(지난 주 목록과 `?week=` 스냅숏 문자열)·TC-011(다른 주·match-deep·다른 궁합 비노출)·TC-013(네 렌더의 로또 다섯 줄) | 같은 명령에서 TC-fortune-calendar-007·009·010·011·013 이 통과한다. 산 주 구매 버튼 없음과 환불 뒤 다시 보임, 세션 P·O 의 같은 상세 문자열, 지난 주 목록과 `?week=` 고른 자리의 스냅숏 문자열, 다른 주·match-deep·다른 궁합 비노출, 네 렌더의 로또 다섯 줄이 같다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 1 | integration | 같은 명령. TC-008(세 구매 저장소의 `already_bought`·`reused`·새 행)과 TC-016(열기 전 자리의 문서 순서와 문구·열어보기 200 두 번·환불 거절·1,000원 전액·처리 중 409). 대부분 TASK-3·4 코드가 받고 페이지는 "확인 뒤 열기 전 표시"를 받는다 | 같은 명령에서 TC-fortune-calendar-008·016 이 통과한다. 메모리·D1·파일 세 구매 저장소에서 결제 확인 구매가 있으면 `already_bought`·결제 요청 0, 결제 확인 전 행만 있으면 같은 행 id 로 결제 요청 한 번(`reused`), 환불된 행만 있으면 새 행으로 결제 요청 한 번이고 확인 뒤 궁합 페이지의 이번 주 상세 자리가 열기 전 표시다. 열기 전 자리의 문서 순서와 문구, 열어보기 200 두 번과 열람 시각 불변, 연 구매 환불 거절·새 저장소의 열지 않은 구매 1,000원 전액, 환불 처리 중 409 다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | integration | `match-page-week-gate.test.ts`. `vi.spyOn(getMatchWeekView)` 로 (a) 한국어 아님(`en`) + 단계 열림과 (b) 한국어 + 단계 닫힘에서 호출 0회를 단언한다. (c) 한국어 + 단계 열림은 호출 1회에 인자 `(id, now, { week, paid })` 로 대조군이다. 같은 시험이 `getNow` 호출 수(닫힘 0·열림 1)와 `searchParams` 없음·배열 허용과 `PeriodDeepArea` props 에 함수가 없음도 본다 | 새 비인수 단위 테스트가 한국어가 아닌 로캘과 `week` 단계가 닫힌 경우 궁합 페이지 렌더 동안 `getMatchWeekView` 호출이 0회임을 `vi.spyOn` 으로 확인하고 통과한다. |
| V4 | 3 | static | `opengraph-isolation.test.ts` 가 `apps/web/app/[locale]/match/[id]/opengraph-image.tsx` 를 읽어 `fortune-calendar` 일치 0줄을 단언한다(`rg -n "fortune-calendar" apps/web/app/[locale]/match/[id]/opengraph-image.tsx` 와 같은 범위). 지금 값은 0 이다 | `rg -n "fortune-calendar" apps/web/app/[locale]/match/[id]/opengraph-image.tsx` 출력이 0줄이다. |
| V5 | 3 | static | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 install·test·typecheck·lint·build 를 돈다. 착수 전에 기록한 기존 궁합 페이지 시험 통과 수와 비교한다. `GATE_REPEAT_STOP` 이 나오면 더 고치지 않고 보고서에 옮긴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 같은 실행에서 기존 궁합 페이지 테스트의 통과 수가 착수 전과 같다. <!-- style-exempt: task V 원문 인용 --> |

V2·V3 의 TC 일부는 선행 task 코드만으로 이미 통과할 수 있다. 그래도 이 batch 의 명령으로 통과를 확인해 자가검증 기록에 적는다.

## 5. 리스크·트레이드오프

- 리스크 1: 공용 심볼 fan-in. 수정하는 export 는 `PeriodDeepAreaProps.messages` 타입 하나다. graphify skip 사유는 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 hook 으로 막히기 때문이다. 재귀 grep 도 막혀 caller 수는 세지 못했다. 알려진 caller 는 TASK-5 의 `period-deep-area.test.tsx` 와 인수 시험 `period-open-area.test.tsx` 와 앞으로 붙일 TASK-8 의 결과 페이지다. 대응: 타입을 `Omit` 으로 넓히기만 하므로 기존 호출(`PeriodDeepMessages` 전체)이 그대로 대입된다. 컴포넌트 본문은 `pastItem` 을 쓰지 않는다(Read 로 확인).
- 리스크 2: 서버 컴포넌트가 클라이언트 컴포넌트로 함수를 넘기면 운영 빌드나 런타임에서만 터진다(J4). 대응: B1 시험이 요소 트리를 걸어 `PeriodDeepArea` props 의 함수 값 유무를 센다. V5 에서 `corepack pnpm build` 도 돈다. 빌드가 함수 prop 을 정적으로 못 잡을 수 있어 시험이 1차 방어다.
- 리스크 3: 단계가 닫힌 기존 시험이 깨질 수 있다. 정적 import 가 늘어 모듈 로딩이 달라지고 `searchParams` 없이 부르는 호출이 있다(J5). 대응: 게이트(`isKoreanLocale` → `isPhaseReleased`)를 `getNow` 보다 앞에 두고 닫힘에서는 `getNow` 도 부르지 않는다. B1 래퍼가 기존 open-to-unlock 시험까지 함께 돈다. TC-025·050 골든은 닫힘 렌더의 글자가 같음으로 지킨다.
- 리스크 4: 헤더 위에 이번 주 영역이 오면 페이지 제목이 아래로 밀린다. 대응: 인수 시험이 순서를 못박았으므로 되돌릴 수 없다. 모바일 폭에서 첫 화면에 제목이 어떻게 보이는지 사람 눈으로 본다(남은 위험 4).
- 리스크 5: legacy 분기의 자리 확인이 시험 밖이다(남은 위험 1). 대응: B2 에서 `MatchReportView` 바로 앞 형제인지 코드로 읽어 자가검증 기록에 적는다. 무료 기간 기록을 만드는 인수 시험 지원이 이미 있으면 시험을 더한다.
- 리스크 6: 요청당 `getNow()` 는 한 번이어야 한다. 두 번 부르면 월요일 0시 경계에서 영역과 상세 자리가 서로 다른 주를 가리킬 수 있다. 대응: 페이지가 `now` 를 한 번 받아 뷰 함수에만 넘긴다. B1 시험이 호출 수를 센다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 부분 충족(batch 1 몫 TC-001·003·048 통과, 057 은 batch 2) · integration 맨 명령 CIC-0002 의 week-boundary·week-free-line·next-change-notice. V2 미충족 · TC-007·009·011·013 통과, TC-010 실패(week-past-weeks.test.ts:131 스냅숏 JSON 에 `5 · 6 · 26 · 29 · 37 · 41` 형 문자열이 없음. 스냅숏은 로또를 숫자 배열로 저장하고 DeepBody 는 formatLottoLine 으로 이어 그려 batch 밖 코드가 닿는 곳이라 이 batch 에서 고치지 못함. 131줄 뒤의 목록 링크·aria-current·`?week=` 자리는 미확인). V3 충족 · TC-008·016 통과. V4 충족(batch 1 몫) · integration match-page-week-gate.test.ts. V5 는 batch 3 · 래퍼 GATE_VERIFY_RESULT=green checks=5 (착수 전과 후 모두 green; 래퍼가 시험 수를 세지 않아 기존 궁합 페이지 시험 통과 수는 비교 못 함 tests=unset). CIC-0002 전체에는 group·kept·result 페이지 등 다른 task 몫 실패가 함께 나옴 | skip: 수정한 export 는 `PeriodDeepAreaProps.messages` 타입 하나이고 이 worktree 에 `.planning/graphify-out` 이 없으며 graphify MCP 가 worktree 에서 막힘. 타입을 `Omit` 으로 넓히기만 해 기존 호출은 그대로 대입됨(알려진 caller 3: period-deep-area.test.tsx·period-open-area.test.tsx·이 페이지) | 판별자 둘. (1) 고른 주 자리 messages 에 pastItem 을 되돌려 넣으면 `산 지난 주를 고르면 클라이언트 상세 자리 두 곳 모두 props 에 함수 값이 없다` 가 `expected [ 'messages.pastItem' ] to deeply equal []` 로 실패, 원복 뒤 6건 통과. (2) 페이지 게이트에서 `isKoreanLocale(locale)` 를 빼면 `한국어가 아닌 로캘에서 ...` 가 `expected "getMatchWeekView" to be called +0 times, but got 1 times` 로 실패, 원복 뒤 통과. 구현 전 red 도 확인(6건 중 4건 실패, 부정 단언 2건은 구현 전에 이미 통과하는 것이 당연해 양성 대조 짝의 몫) | - 테스트: apps/web/server/fortune-calendar/match-page-week-gate.test.ts ← V4 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 2·화면 동작 2<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응<br>- 모킹: 서버 모듈 여덟 개와 next 모듈 넷, 기준 시각 spy 와 뷰 spy 가 협력자인 통합 렌더(페이지가 서버 모듈 여덟 개를 import 함, 인수 시험 module-mocks 머리 그대로) ← V4. 인수 시험 지원 파일은 apps/web typecheck 밖이라 문자열 경로 동적 import 로 불러옴<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · integration 맨 명령 CIC-0002 의 year-match-line(TC-057 통과. 1·3·7·8·9·11·13·16·48 도 통과, 010 은 batch 1 에 적은 알려진 실패 그대로). V4 충족(batch 2 몫) · integration match-page-week-gate.test.ts 8건 통과. 래퍼 GATE_VERIFY_RESULT=green checks=5. 그해 문장 자리: 구매 전은 Paywall 바로 앞(시험으로 확인), 열기 전·연 뒤 구매는 ReportArea 바로 앞(TC-057), 무료 기간 기록은 MatchReportView 바로 앞(코드 읽기로만 확인, 시험 없음). getNow 는 batch 1 의 요청당 1회 그대로 | skip: 새로 만든 export 없음, page.tsx 는 default export 한 개이고 시그니처 불변 | 구현 전 red 확인: 새 시험 `구매 전 화면에서 그해 궁합 문장 바로 다음 형제는 결제 안내다` 가 `expected [] to have a length of 1 but got +0` 로 실패, 구현 뒤 8건 통과. 구현을 되돌리는 별도 회차는 돌리지 않음(구현 전 red 가 같은 판별자) | - 테스트: apps/web/server/fortune-calendar/match-page-week-gate.test.ts ← V1 — 케이스 2개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V·결함 종류 대응(닫힘 케이스는 열림 케이스의 부정 짝)<br>- 모킹: batch 1 과 같은 서버 모듈 대체 묶음을 그대로 씀<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V4(static) 충족 · static opengraph-isolation.test.ts 2건 통과, opengraph-image.tsx 단일 파일 Grep `fortune-calendar` 0건. V5 충족 · static 래퍼 GATE_VERIFY_RESULT=green checks=5(install·test·typecheck·lint·build 모두 ok; tests=unset 이라 시험 수 비교는 못 함, batch 1·2 와 같은 green). V1 충족 · integration 맨 명령 개별 실행으로 TC-001·003·048·057 통과. V2 부분 충족 · TC-007·009·011·013 통과, TC-010 은 batch 1 에 적은 알려진 실패 그대로(week-past-weeks.test.ts:131 스냅숏 JSON 이 로또를 숫자 배열로 담아 문자열 `5 · 6 · 26 · 29 · 37 · 41` 이 없음, 사람 판정으로 넘김). V3 충족 · TC-008·016 통과. CIC-0002 전체 실행에는 group·kept·checkout·result 페이지 등 다른 task 몫 실패와 TC-056(결과 화면 안내)이 함께 나옴 | skip: export 변경 없음(새 시험 파일만 추가) | 판별자: 공유 이미지 소스에 임시로 `import "@/server/fortune-calendar/release";` 를 넣으면 `공유 이미지 라우트 소스에 fortune-calendar 가 든 줄이 없다` 가 `expected [ 2 ] to deeply equal []` 로 실패. 원복 뒤 2건 통과, `git diff --stat HEAD` 출력 없음(원복 확인), Grep 0건 | - 테스트: apps/web/server/fortune-calendar/opengraph-isolation.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (정적 소스 격리 확인이라 다섯 종류 밖. V4 의 static 줄이 요구해 씀)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 실제 소스 단언 1개와 검사 함수가 금지 낱말 줄을 잡는지 보이는 고정 문자열 대조 1개<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: e233f91
- 착수 전 기록: 래퍼를 한 번 돌려 기존 궁합 페이지 시험(open-to-unlock 의 match 관련 파일 포함)의 통과 수를 자가검증 기록 1행에 적는다.
- 새 시험 `match-page-week-gate.test.ts` 의 `vi.mock` 머리는 `week-free-line.test.ts` 24~44줄 묶음을 그대로 복사한다. 그래서 협력자 대체가 상한(3개)을 넘는다. 자가검증 기록 `테스트` 칸에 `모킹:` 줄로 사유(페이지가 서버 모듈 여덟 개를 import 하는 통합 렌더)를 적는다.
- `vi.spyOn(모듈, "getMatchWeekView")` 가 ESM 내보내기를 바꾸지 못하면 `vi.mock` 팩토리에서 원본을 `vi.fn` 으로 감싸는 방식으로 바꾼다. 선례는 `non-korean-hidden.test.ts` 의 `vi.spyOn(resultGroupArea, "getResultGroupArea")` 다.
- `non-korean-hidden.test.ts`(TC-041)는 이미 여덟 로캘의 페이지를 단계 열림으로 그려 새 자리가 없음을 본다. 새 시험은 호출 횟수만 더 본다.
- PR 본문에 적을 것: 판정 요약 J1~J8, 분기별 그해 문장 위치(J2), 임시 `buyHref`(J3).
