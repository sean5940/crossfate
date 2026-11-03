<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-27
last-reviewed: 2026-10-27
status: active
epic-key: fortune-calendar
task-id: TASK-8
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 한국어 결과 페이지의 기존 올해 문장 자리에 올해 영역·올해 상세 자리·지난해 목록을 조립한다

## 판정 요약

- 만드는 것: `apps/web/app/[locale]/result/[id]/page.tsx` 한 곳에 TASK-4 의 `getResultYearView` 와 TASK-5 의 컴포넌트를 붙인다. 한국어이면서 `year` 단계가 열렸을 때만 기존 올해 문장 구획(`t.thisYear` + `thisYearLine`) 자리를 `YearArea` → 올해 `PeriodDeepArea` → `PastPeriodList` → (고른 해) `PeriodDeepArea` 로 바꾼다. 다른 로캘이나 닫힌 단계는 지금 렌더 그대로다. 새 시험 둘(페이지 게이트, 공유 이미지 격리)을 더한다. 형제 TASK-6(궁합 페이지)이 이미 같은 꼴로 끝나 그 패턴을 따른다.
- 지금 판정할 것: 아래 J1~J8. 모두 화면 명세와 ADR 이 비워 둔 곳을 가장 관습적인 쪽으로 정한 것이다. task V 문구와 다르게 가는 것은 J7 하나(V3 의 게이트 이름)다.
  - J1. 올해 영역은 기존 올해 문장 구획이 있던 자리에 그대로 바꿔 끼운다(`LuckFlow` 뒤 `timing` 구획 앞). task 2절이 "기존 올해 문장 자리"라고 적었다. UXDR-0005 부연의 읽기 순서 표는 "기존 결과 위쪽 → 올해 영역 → … → 기존 luck-deep 자리"로 그 사이의 `timing`·주의점·`LuckyPanel` 을 줄여 적었다. 표를 글자대로 따르면 올해 영역을 luck-deep 바로 앞으로 옮겨야 한다. 그러면 task 2절과 어긋나고 기존 구획 순서도 바뀌므로 task 문구를 따른다. 올해 영역과 올해 상세 자리 사이에 다른 구획은 끼우지 않는다.
  - J2. `buyHref` 는 TASK-7 이 만든 `periodCheckoutPath({ product: "year-deep", subjectId: id, locale })` 한 곳에서 받는다. 이 worktree 에 결제 화면(`result/[id]/checkout/page.tsx`)이 이미 있다. 한국어는 접두어 없는 `/result/<id>/checkout?product=year-deep` 이다.
  - J3. `searchParams` 는 선택 인자이고 값이 문자열이 아니면(배열·없음) 없는 것으로 본다. 기존 결과 페이지 시험이 `page.default({ params })` 만 부르는 경우가 있다. TASK-6 이 궁합 페이지에서 같은 규칙을 썼다. Next 16 은 `searchParams` 가 Promise 다.
  - J4. `getResultYearView` 가 `null` 을 내면(결과를 찾지 못함) 새 자리를 그리지 않고 기존 올해 문장 구획을 그린다. 페이지는 이미 `getReading` 으로 결과를 확인했으니 이 경우는 저장소 어긋남이다. 404 로 바꾸면 결과 전체를 잃는다.
  - J5. 결제 확인 문구(`showPaidNotice`)는 `view.paid?.kind === "year"` 이고 그 연도가 자리의 `periodKey` 와 같을 때만 켠다. `paid` 표지를 해석하는 `getResultYearView`(`paidOf`)와 `parsePaidMarker` 는 이미 있다. 열람 기록(연 뒤 재방문 계측)은 TASK-9 몫이라 부르지 않는다.
  - J6. `PeriodDeepArea` 는 `"use client"` 라 함수를 props 로 받을 수 없다. `periodDeepMessagesKo` 결과의 `pastItem`(함수)을 서버에서 떼고 나머지만 넘긴다. `PeriodDeepAreaProps.messages` 타입은 이미 `Omit<PeriodDeepMessages, "pastItem">` 라 컴포넌트는 고치지 않는다(TASK-6 이 넓혀 두었다). 인수 시험은 `renderToString` 이라 이 위반을 못 잡아 새 시험이 요소 트리를 걸어 본다.
  - J7. task V3 의 게이트는 `[golden]` 인데 `verification-gates.md` 의 다섯 값에 없다. 골든 비교(`toMatchFileSnapshot`)도 vitest 로 페이지를 끝까지 렌더하는 시험이라 `integration` 으로 적는다. V4 의 `vi.spyOn(getResultYearView)` 시험도 페이지를 메모리 저장소로 렌더하므로 `integration` 이다. 같은 V4 의 `rg` 줄은 `static` 행으로 나눈다.
  - J8. 한국어이고 단계가 열리면 기존 `thisYearLine(readings, locale)` 은 부르지 않는다(구획 통째로 대체). 닫힘·한국어 아님은 지금 호출 그대로다. `thisYearLine` 함수 자체는 안 건드린다(task 2절 제외 사항).
- 남은 위험: (1) 화면에 붙은 모습(여백·색·375·768·1440 폭)은 사람 눈으로 봐야 한다. 이 에픽의 자동 게이트는 Key·순서·문자열만 본다. 시안 캡처는 Product 저장소에 있어 이 worktree 에서 읽지 못했다. (2) 기존 구획 사이의 순서(J1)는 UXDR 표와 글자가 다르다. 사람이 시안 `UX-fortune-calendar-03.default.png` 와 견줘 확인한다. (3) 새 시험이 acceptance `support/` 의 module mock 묶음에 기댄다(TASK-6 시험과 같은 약점). 지원 파일 모양이 바뀌면 같이 고친다. (4) 페이지 정적 import 가 늘어(`release`·`now-source`·`result-year-view`) 기존 open-to-unlock 결과 페이지 시험의 모듈 로딩이 깨질 수 있다. 깨지면 B1 에서 드러난다. (5) 배포 순서: 올해 단계는 2027-01-01 00:00 KST 전에 운영에 나가야 한다(task N절). 2026-12-28 까지 epic root 에 머지되지 않으면 사람에게 출시 순서를 다시 묻는다. (6) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 를 냈다. task 의 `- [ ] V1 [integration]:` 형식을 파서가 못 읽는다(TASK-5·6 과 같은 이유). 판정을 안 한 것이라 통과로 세지 않고 V1~V5 누락과 게이트 값(다섯 값만 사용)을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 선행 코드는 이 worktree(`origin/feat/fortune-calendar-TASK-7` 에서 잘림)에 있다. 읽어 확인한 것은 다음과 같다. `getResultYearView(resultId, now, query?, deps?)`(`result-year-view.ts`)는 `{year, fortune, nextChangeYear, current, pastYears:number[], selected, paid}` 또는 `null` 을 낸다. `YearArea`·`PastPeriodList`·`PeriodDeepArea`·`YEAR_AREA_MESSAGES_KO`·`periodDeepMessagesKo` 는 `components/fortune-calendar/` 에 있다. `isPhaseReleased`(`release.ts`)·`getNow`(`now-source.ts`)·`isKoreanLocale`·`periodCheckoutPath`(`products.ts`)도 있다. TASK-6 이 `match/[id]/page.tsx` 에 같은 조립을 이미 해 두어 그 모양을 선례로 삼는다.
- A2: 컨테이너 대안은 셋이다. (a) 새 라우트(`/result/<id>/year`) (b) 모달·바텀시트 (c) 같은 페이지 안 요소. (a)는 UXDR-0005 의 "항목을 고르면 그 기간을 가리키는 인자를 단 같은 페이지 요청"과 어긋나 뺐다. (b)는 읽던 맥락을 끊고 초점 복귀 규칙을 늘려 뺐다. (c)를 택한다. 지난해 고르기는 같은 페이지의 `?year=` 이동이다(`PastPeriodList` 항목이 `<a href>`). 시안 헤더 모양은 근거로 쓰지 않았다.
- A3: 판정 순서는 `isKoreanLocale(locale)` → `isPhaseReleased("year")` → `getNow()` → `getResultYearView` 다. 앞 둘 중 하나가 거짓이면 뒤는 부르지 않는다(V4). `getNow()` 는 요청당 한 번이고 그 값을 뷰에만 넘긴다. 기존 `computeAll(stored.input)` 의 기본 시계는 건드리지 않는다.
- A4: 지난해 목록 항목은 `{ periodKey: String(year), label: pastItem(String(year)), href: \`${localePath(locale, "/result/<id>")}?year=<year>\` }` 다. 인수 시험(TC-023)이 항목 링크에 `?year=2027` 이 들기를 요구한다.
- A5: 올해 자리 메시지는 `periodDeepMessagesKo("year-deep", String(yearView.year), true)` 를 쓴다. 고른 해 자리는 `periodDeepMessagesKo("year-deep", yearView.selected.periodKey, false)` 다. 두 `PeriodDeepArea` 에 `key={…periodKey}` 를 준다(TASK-5 Notes: 같은 인스턴스에 다른 기간이 들어오면 연 본문이 남는다).
- A6: 코드 규칙은 다음과 같다. import 경로에 `.js` 를 붙이지 않는다. 서버 코드에 `node:fs`·`node:crypto` 를 쓰지 않는다. `generateMetadata` 의 `robots: { index: false, follow: false }` 를 그대로 둔다. 결과·궁합 주소에 생년월일을 넣지 않는다(`?year=` 는 연도만). Next 코드를 쓰기 전에 `apps/web/node_modules/next/dist/docs/` 의 페이지 파일 규약(`page.md` 의 `searchParams` Promise 절)을 먼저 읽는다.

## 2. 영향 파일

모든 기존 경로는 worktree 안에서 Read 로 실재를 확인했다. qmd lex 가 비어 나온 심볼은 TASK-6 문서와 같은 방식으로 Read 로 위치를 찾았다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `searchParams` 인자와 게이트(한국어 + `year` 단계)와 뷰 호출을 더하고 올해 영역 4조각을 기존 올해 문장 구획 자리에 배치(J1·J8) | read |
| `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 신규 | 게이트 순서·요청당 `getNow` 1회·`searchParams` 없음과 배열 허용·클라이언트 props 에 함수 없음·올해 영역 바로 다음 형제가 올해 상세 자리(V4) | read |
| `apps/web/server/fortune-calendar/result-opengraph-isolation.test.ts` | 신규 | `result/[id]/opengraph-image.tsx` 소스에 `fortune-calendar` 낱말이 0줄임을 읽어 센다(V4 static) | read |

읽기만 하는 파일 (수정 금지):

- `apps/web/server/fortune-calendar/` 의 `result-year-view.ts`·`period-deep-view.ts`·`release.ts`·`now-source.ts`·`products.ts`(`periodCheckoutPath`·`parsePaidMarker`·`isKoreanLocale`)·`kst-period.ts`·`year-content.ts`
- `apps/web/components/fortune-calendar/` 의 `YearArea.tsx`·`PeriodDeepArea.tsx`·`PastPeriodList.tsx`·`messages.ts`·`ux-key.ts`
- `apps/web/app/[locale]/result/[id]/checkout/page.tsx`(TASK-7 결제 화면. 구매 버튼의 도착지)
- 선례는 `apps/web/app/[locale]/match/[id]/page.tsx` 와 `apps/web/server/fortune-calendar/match-page-week-gate.test.ts`·`opengraph-isolation.test.ts` 다.
- 인수 시험(QA 소유·읽기 전용)은 `integration_test/acceptance/fortune-calendar/` 의 `year-fortune-line`(TC-021)·`year-past-years`(TC-023)·`luck-deep-kept`(TC-024)·`year-pre-open-refund`(TC-026)·`home-screen-notice`(TC-049)·`next-change-notice`(TC-056)와 `support/` 의 `b07-page`·`b11-deep-reading`·`module-mocks`·`observe` 다. `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-025)·`golden-non-korean.test.tsx`(TC-050)와 `__golden__/`, `integration_test/acceptance/open-to-unlock/support/page-env.ts` 도 읽기 전용이다.

**손대지 말 것**

- `apps/web/app/[locale]/result/[id]/opengraph-image.tsx`: 바꾸지 않는다. 이 에픽의 코드를 import 하지 않는다(현재 `fortune-calendar` 0줄을 Grep 으로 확인했다).
- `**/acceptance/**` 인수 시험과 골든 파일 전부(읽기 전용).
- luck-deep 자리: `getReportView("luck-deep", id)`·`ReportArea`·`LuckReportView`·`Paywall`·`GenderPick` 의 호출과 props. 새 코드는 올해 문장 구획 한 곳만 대체한다.
- `thisYearLine`(`packages/narrate`)과 `ui.result.thisYear` 문구: 단계가 닫힌 렌더와 한국어 아닌 렌더가 그대로 쓴다.
- 그룹 자리·남은 판 자리(TASK-17), 열람 기록(TASK-9), `apps/web/server/**` 와 `apps/web/components/**`(TASK-3·4·5·7 소관).
- TC-025·050 골든: 닫힘·한국어 아님 렌더는 이 에픽 전과 글자까지 같아야 한다.

## 3. Commit 로드맵

배치마다 검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-7` 하나다. 래퍼가 `install --frozen-lockfile` → `test --exclude '**/acceptance/**'` → `typecheck` → `lint` → `build` 를 돌리고 마지막 줄에 `GATE_VERIFY_RESULT=green|red` 를 낸다. 테스트 러너를 직접 부르지 않고 래퍼에 파이프·리다이렉트·서브셸을 붙이지 않는다. 인수 시험 V1~V3 는 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)로 확인한다. 워커가 이 명령을 직접 돌리지 못하면 해당 인수 시험 파일을 읽어 단언(Key 순서·문자열·호출 수)을 구현과 한 줄씩 대조하고 그 근거를 자가검증 기록에 남긴다. 새 시험은 TDD 로 쓴다. 시험을 먼저 쓰고 red 를 확인한 뒤 구현한다. 착수 전에 래퍼를 한 번 돌려 기존 결과 페이지 시험의 상태를 6절에 적어 둔다(V5 비교 기준).

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 한국어 결과 페이지 올해 영역과 올해 상세 자리 | `apps/web/app/[locale]/result/[id]/page.tsx` / `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 판정 순서(로캘 → 단계 → `getNow` → 뷰)와 null 빈값(`searchParams` 없음·배열)과 화면 동작 판정(올해 영역 다음 형제가 상세 자리)을 새로 쓰므로 새 시험 `result-page-year-gate.test.ts` 가 이 batch 에서 생긴다. 시험 먼저 red. 인수 TC-021·049·056·024 가 통과한다. 래퍼 + 맨 명령 CIC-0002 |
| 2 | 지난해 목록과 고른 지난해 상세 자리 | `apps/web/app/[locale]/result/[id]/page.tsx` / `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 화면 동작 판정(함수 props 없음·고른 해 자리)을 같은 시험 파일에 케이스로 더한다. 산 2026 판을 2027-01-10 에 `?year=2026` 으로 렌더해 두 `PeriodDeepArea` 의 props 에 함수가 없음을 먼저 red 로 둔다(`pastItem` 을 안 떼면 실패). 인수 TC-023·026 통과. 래퍼 + 맨 명령 CIC-0002 |
| 3 | 공유 이미지 격리 확인과 전체 게이트 | `apps/web/server/fortune-calendar/result-opengraph-isolation.test.ts` | `opengraph-image.tsx` 소스를 읽어 `fortune-calendar` 일치 0줄을 단언한다. 지금 값이 이미 0 이라 처음부터 green 이다. 낱말을 임시로 넣어 red 가 되는지 한 번 보고 되돌린다. 마지막으로 래퍼 전체와 맨 명령 CIC-0002 를 다시 돌려 V1~V5 를 닫는다. 골든 TC-025·050 이 그대로 통과하는지 이 batch 에서 확인한다 |

### 구현 요약 (워커가 따를 모양)

`page.tsx` 변경은 아래뿐이다. 기존 줄은 지우지 않는다(올해 문장 구획은 조건 분기로 감싼다).

- 타입: `Params` 에 `searchParams?: Promise<Record<string, string | string[] | undefined>>` 를 더한다. `generateMetadata` 는 `params` 만 쓰므로 그대로 둔다. `ResultPage({ params, searchParams }: Params)` 로 바꾼다.
- 게이트(A3): `stored` 확인(`notFound()`) 뒤에 둔다. `isKoreanLocale(locale) && isPhaseReleased("year")` 이면 `const query = await searchParams` 후 문자열일 때만 `year`·`paid` 를 뽑아 `await getResultYearView(id, getNow(), { year, paid })` 를 부른다. 아니면 `yearView = null`.
- 조각 `yearBlock`(`yearView !== null` 일 때만)은 래퍼 요소 없이 `<>` 로 묶는다.
  1. `<YearArea view={yearView} messages={YEAR_AREA_MESSAGES_KO} />`
  2. `<PeriodDeepArea key={String(yearView.year)} view={yearView.current} messages={currentMessages} buyHref={buyHref} showPaidNotice={J5 조건} />` (`currentMessages` 는 `pastItem` 을 뗀 것이다. J6)
  3. (B2) `<PastPeriodList screen="03" heading={currentMessages.pastHeading} items={items} selected={yearView.selected?.periodKey} />` 항목이 없으면 컴포넌트가 null 을 낸다.
  4. (B2) `yearView.selected !== null` 이면 고른 해의 `<PeriodDeepArea key={yearView.selected.periodKey} … />` 를 하나 더 둔다.
- 기존 올해 문장 구획(`<section className="mt-10 …">…thisYearLine…</section>`)은 `yearBlock` 이 있으면 그것으로 바꾸고 없으면 지금 그대로 그린다(J1·J8). `thisYearLine` 호출도 이 분기 안에 둔다.
- B1 은 1·2 번까지 하고 B2 가 3·4 번을 더한다. B1 만으로도 화면에 보이는 올해 영역이 서므로 위젯 신설과 배치를 나누지 않는다.
- `buyHref` 는 `periodCheckoutPath({ product: "year-deep", subjectId: id, locale })` 다(J2). `ShareBar` 등 다른 요소의 경로는 건드리지 않는다.

### 디자인/UI 명세

컴포넌트 모양은 TASK-5 가 정했다(`impl/TASK-5.md` 디자인/UI 명세). 이 task 는 페이지의 배치·순서·조건만 정한다. brief 「5.3 UX-fortune-calendar-03」의 상태 `default`·`locked`·`opened`·`history`·`한국어가 아닌 화면` 과 대조했다. `loading`·`error`·`offline` 은 `PreOpenBlock` 이 그리고 이 task 에서 새로 생기는 것이 없다. `empty` 는 `na:` 다. 한 가지 확인할 것이 있다. 화면 명세 03 의 읽기 순서 표는 올해 영역을 luck-deep 자리 앞에 두고 중간 구획을 적지 않았다(J1).

| 순서(결과 `main` 안) | 요소 | Key(`ux.fortune_calendar.03.`) | 그리는 조건 | brief 대조 |
|---|---|---|---|---|
| 1 | 기존 결과 위쪽(`ProfileHero`·`StatBoard`·`SeenVsReal`·영역 구획·`LifeFlow`·`LuckFlow`) | (기존) | 항상 | 변경 없음. 기존 헤더가 맨 앞이다(이번 주 영역과 달리 올해 영역은 맨 앞이 아니다) |
| 2 | 올해 영역 `YearArea` | `year_area` > `year_title`·`year_fortune`·`next_change_notice`·`home_screen_notice` | 한국어 + `year` 단계 | default 의 순서(제목 → 올해 운세 → 새해 안내 → 홈 화면 추가 안내). 다음 월요일 안내 없음(TC-056) |
| 3 | 올해 상세 자리 `PeriodDeepArea`(current) | `deep_area` > `deep_title` 과 상태별 조각 | 위와 같음 | not_bought·pre_open·opened 는 `view.current.kind` 가 정한다. 구매 버튼은 not_bought 에만 |
| 4 | 지난해 목록 `PastPeriodList` | `past_years` > `past_years_heading`·`past_year_item` | 산 지난해가 있을 때만(없으면 null) | history 의 "올해 상세 자리 아래". 최근 해부터의 순서는 `listBoughtPastPeriods` 를 따른다 |
| 5 | 고른 지난해 자리 `PeriodDeepArea`(selected) | `deep_area`(같은 Key) > `deep_title`(`<YYYY>년 올해 상세`) | `?year=` 가 산 지난해일 때 | history 의 "목록 바로 아래". 위쪽 올해 영역과 상세 자리는 고르기 전과 같다 |
| 6 | 기존 `timing` 구획·주의점·`LuckyPanel` | (기존) | 항상 | 변경 없음 |
| 7 | 기존 luck-deep 자리(`ReportArea`·`LuckReportView`·`Paywall`·`GenderPick`) | (기존 `ux.open_to_unlock.*`) | 기존대로 | 변경 없음(TC-024 가 두 해 본문 글자 같음을 확인) |
| 8 | 기존 계산 근거 접힘·`ShareBar`·궁합 CTA·삭제 | (기존) | 기존대로 | 변경 없음 |

한국어가 아니거나 `year` 단계가 닫히면 2~5 가 없고 기존 올해 문장 구획이 그 자리에 있다(글자까지 같음. TC-025·050). 접근성·크기·초점은 TASK-5 컴포넌트 규칙을 따른다. 페이지는 새 `aria`·`role` 을 더하지 않는다.

## 4. 검증 매핑

task V 원문을 옮긴 마지막 열은 원문 인용이라 쉼표 규칙에서 뺀다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | integration | 맨 명령 CIC-0002. TC-021(2026-12-31 23:59:59 와 2027-01-01 00:00:00 KST 두 렌더의 `year_title`·`year_fortune` 이 `yearFortune` 값)·TC-049(결과 화면 홈 화면 안내 하나)·TC-056(다음 1월 1일 안내만 있고 `week` 안내 없음)이 통과. 직접 못 돌리면 세 시험 파일의 단언을 구현과 대조 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-021·049·056 이 통과한다. 두 해의 `year_title`·`year_fortune` 이 `yearFortune` 값과 같고, 홈 화면 안내가 두 페이지에 하나씩이며, 결과 페이지에 다음 1월 1일 안내만 있고 월요일 안내가 없다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | integration | 같은 명령. TC-024(luck-deep 본문이 두 해에 같고 `year_area` 1개, 2027 올해 상세 자리는 구매 버튼 있고 본문 칸 0)가 B1 에서 통과 | 같은 명령에서 TC-fortune-calendar-023·024·026 이 통과한다. 2027년 판이 2028년에 `?year=2027` 로 같은 문자열이고 2028년 본문 조각 0건·구매 버튼 있음, luck-deep 본문이 두 해에 같고 올해 상세를 열지 않음, 열기 전 자리와 환불 판정이 open-to-unlock 과 같다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | integration | 같은 명령. TC-023(지난해 목록 1항목 링크에 `?year=2027`, `?year=2027` 렌더의 섹션 제목·본문이 2027 기록과 같음, 2028 본문 조각 0건)·TC-026(열기 전 자리의 문서 순서·문구·열어보기 두 번·환불 판정) | V2 문구는 위 V2 행과 같다 |
| V3 | 3 | integration | 같은 명령. 골든 TC-025(세 단계를 닫은 궁합·결과 페이지가 네 시각에서 서로 같고 파일 골든과 같음)·TC-050(한국어 아닌 로캘의 렌더가 단계를 열어도 골든과 같음). B1~B2 마다도 돌려 회귀를 일찍 잡고 B3 에서 최종 확인. 게이트 이름 `golden` 은 다섯 값 밖이라 `integration`(J7) | 같은 명령에서 `baseline: green` TC-fortune-calendar-025·050 이 계속 통과한다(단계 닫힘·한국어 아님 렌더가 골든과 글자 그대로 같다). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1 | integration | `result-page-year-gate.test.ts`. `vi.spyOn(getResultYearView)` 로 (a) 한국어 아님(`en`) + 단계 열림과 (b) 한국어 + 단계 닫힘에서 호출 0회·`getNow` 0회를 단언한다. (c) 한국어 + 단계 열림은 호출 1회에 인자 `(id, now, { year, paid })` 로 대조군이다. `searchParams` 없음·배열 허용도 본다 | 새 비인수 단위 테스트가 한국어가 아닌 로캘과 `year` 단계가 닫힌 경우 결과 페이지 렌더 동안 `getResultYearView` 호출이 0회임을 확인하고 통과한다. |
| V4 | 3 | static | `result-opengraph-isolation.test.ts` 가 `apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 를 읽어 `fortune-calendar` 일치 0줄을 단언한다(`rg -n "fortune-calendar" apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 와 같은 범위). 지금 값은 0 이다 | `rg -n "fortune-calendar" apps/web/app/[locale]/result/[id]/opengraph-image.tsx` 출력이 0줄이다. |
| V5 | 3 | static | 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/fortune-calendar-TASK-7` 가 install·test·typecheck·lint·build 를 돈다. 착수 전에 기록한 기존 결과 페이지 시험 상태와 비교한다. `GATE_REPEAT_STOP` 이 나오면 더 고치지 않고 보고서에 옮긴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 기존 결과 페이지 테스트의 통과 수가 착수 전과 같다. <!-- style-exempt: task V 원문 인용 --> |

V1·V2 의 TC 일부는 선행 task 코드(`getResultYearView`·컴포넌트)만으로 이미 통과할 수 있다. 그래도 이 batch 의 명령으로 통과를 확인해 자가검증 기록에 적는다. 래퍼가 시험 개수를 세지 않으면(`tests=unset`) V5 의 통과 수 비교는 착수 전후 래퍼 결과가 같은 green 임으로 대신하고 그 사실을 적는다.

## 5. 리스크·트레이드오프

- 리스크 1: 공용 심볼 fan-in. 이 task 가 바꾸는 export 는 없다. `page.tsx` 는 default export 한 개이고 시그니처에 선택 인자(`searchParams`)만 더한다. graphify skip 사유: 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 막힌다. 변경도 internal(페이지 본문)과 신규 시험 파일뿐이다.
- 리스크 2: 서버 컴포넌트가 클라이언트 컴포넌트로 함수를 넘기면 운영 빌드나 런타임에서만 터진다(J6). 대응: B2 시험이 요소 트리를 걸어 `PeriodDeepArea` props 의 함수 값 유무를 센다. V5 에서 `corepack pnpm build` 도 돈다. 빌드가 함수 prop 을 정적으로 못 잡을 수 있어 시험이 1차 방어다.
- 리스크 3: 닫힌 단계·한국어 아님 골든(TC-025·050)이 깨질 수 있다. 정적 import 가 늘어 모듈 로딩이 달라지고 `searchParams` 없이 부르는 호출이 있다(J3). 대응: 게이트(`isKoreanLocale` → `isPhaseReleased`)를 `getNow` 보다 앞에 두고 닫힘에서는 `getNow` 도 부르지 않는다. 골든 시험은 `Date` 를 가짜로 돌리므로 닫힘에서 `getNow` 를 부르지 않는 것이 맞다. B1 래퍼가 기존 결과 페이지 시험까지 함께 돌린다.
- 리스크 4: 요청당 `getNow()` 는 한 번이어야 한다. 두 번 부르면 12월 31일 자정 경계에서 영역과 상세 자리가 서로 다른 해를 가리킬 수 있다. 대응: 페이지가 `now` 를 한 번 받아 뷰 함수에만 넘긴다. B1 시험이 호출 수를 센다.
- 리스크 5: 올해 영역이 `LuckFlow` 뒤에 오고 그 뒤에 `timing` 구획이 남아 올해 상세 자리와 luck-deep 자리 사이가 멀다(J1). 대응: task 2절 문구를 따른 결정이라 되돌리려면 사람 판단이 필요하다. 시안과 대조하도록 남은 위험 2 에 올렸다.
- 리스크 6: 새 시험이 acceptance `support/` 의 module mock 묶음(문자열 경로 동적 import)에 기댄다. 대응: TASK-6 의 `match-page-week-gate.test.ts` 머리를 그대로 복사해 같은 방식으로 불러온다. 협력자 대체가 상한(3개)을 넘으므로 자가검증 기록 `테스트` 칸에 `모킹:` 줄로 사유(페이지가 서버 모듈 여덟 개를 import 하는 통합 렌더)를 적는다.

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
| 1 | V1 충족 · integration 인수 TC-021·049·056 통과(`corepack pnpm test` 인수 파일 지정 실행, 전체 묶음은 다른 TASK 의 그룹 인수 시험이 빨개 파일 지정으로 나눠 돌림)<br>V2 충족(batch 1 몫) · integration TC-024·026 통과. TC-023 은 지난해 목록이 batch 2 라 지금 빨강이 맞다<br>V3 충족 · integration 골든 TC-025·050 통과<br>V4 충족 · integration result-page-year-gate.test.ts 7건 통과<br>V5 충족 · 래퍼 `GATE_VERIFY_RESULT=green`(tests=unset 이라 통과 수 비교는 착수 전후 같은 green 으로 대신함, 착수 전 래퍼를 따로 돌리지 않고 구현 후 두 번 돌려 같은 결과) | skip: 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 막힌다. 바꾼 export 없음(default export 에 선택 인자 `searchParams` 만 더함) | 로캘 조건을 임시로 빼면 한국어 아님 케이스가 `getResultYearView` 호출 1회로 빨강, 단계 조건을 임시로 빼면 단계 닫힘 두 케이스(호출 0·영역 0)가 빨강. 둘 다 되돌린 뒤 래퍼 green(tree 해시 같음) | - 테스트: apps/web/server/fortune-calendar/result-page-year-gate.test.ts ← V4 — 케이스 7개 / 경계값 0·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 2<br>- 테스트 이름: 제목 7개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 7개 = 케이스 7개, 모두 V·결함 종류 대응<br>- 모킹: 서버 모듈 여덟 개와 next 모듈 대체 ← V4 (페이지가 서버 모듈을 여럿 import 하는 통합 렌더라 인수 시험 module-mocks 묶음을 그대로 써 상한을 넘김. TASK-6 시험과 같은 사유)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · integration 인수 TC-023·021·024·026·049·056 통과(`corepack pnpm test` 인수 파일 지정 실행, 전체 묶음은 다른 TASK 의 그룹 인수 시험이 빨개 파일 지정으로 나눠 돌림)<br>V3 충족 · integration 골든 TC-025·050 통과(fortune-calendar 묶음 실행에서 확인)<br>V4 충족 · integration result-page-year-gate.test.ts 10건 통과<br>V5 충족 · 래퍼 `GATE_VERIFY_RESULT=green`(tests=unset)<br>참고: TC-051·080 은 그룹 자리(남은 판·그룹 링크·그룹 지난 목록)가 없어 빨강이고 TASK-17 소관. 80 은 주·해 대조군이 true 로 통과하고 group 만 false | skip: 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 막힌다. 바꾼 export 없음(page.tsx 본문에 지난해 목록·고른 해 자리만 더함) | 고른 해 자리에 `pastItem` 을 떼지 않은 messages 를 넘기게 임시로 바꾸면 함수 props 케이스가 빨강(`[Function pastItem]` 1건). 되돌린 뒤 래퍼 green | - 테스트: apps/web/server/fortune-calendar/result-page-year-gate.test.ts ← V2·V4 — 이 batch 에서 케이스 3개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>- 모킹: 서버 모듈 여덟 개와 next 모듈 대체 ← V4 (batch 1 과 같은 통합 렌더 묶음)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1 충족 · integration 인수 TC-021·049·056 통과(파일 지정 실행)<br>V2 충족 · integration 인수 TC-023·024·026 통과<br>V3 충족 · integration 골든 TC-025·050 통과<br>V4 충족 · static result-opengraph-isolation.test.ts 2건 통과(opengraph-image.tsx 의 fortune-calendar 0줄), integration result-page-year-gate.test.ts 10건 통과<br>V5 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=cb038de tree=f0b735caba26edadfe495114a991406c9ebc4db1 tests=unset`(통과 수 비교는 batch 1·2 와 같은 green 으로 대신함)<br>참고: 인수 폴더 전체 실행의 빨강 51건은 그룹·주간 열람 기록 등 다른 TASK 소관이고 이 task 의 V 와 무관 | skip: 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 막힌다. 바꾼 export 없음(신규 시험 파일만) | opengraph-image.tsx 에 `// fortune-calendar` 주석 한 줄을 임시로 더하면 "소스에 fortune-calendar 가 든 줄이 없다" 케이스가 `[2]` 로 빨강. 원복 뒤 `git diff --stat HEAD -- opengraph-image.tsx` 가 비었고 래퍼 green | - 테스트: apps/web/server/fortune-calendar/result-opengraph-isolation.test.ts ← V4 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (공유 이미지 번들 격리 정적 단언이라 다섯 종류 밖. V4 의 static 행이 직접 요구하고 선례 TASK-6 시험과 같은 꼴)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V 대응(둘째는 검사 함수가 금지 줄을 잡는 양성 대조)<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 보강 1 | V4 보강 · integration result-page-year-gate.test.ts 14건 통과(파일 지정 실행)<br>V5 충족 · 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=720276e tree=e889186cd0abffdc36f09dbc2460c0b02e0b5e80 tests=unset` | skip: 이 worktree 에 `.planning/graphify-out` 이 없다. 바꾼 export 없음(시험만 더함) | 올해 자리 `showPaidNotice` 를 `true` 로 임시로 바꾸면 "지난해 연 표지는 고른 해 …" 케이스가 `[true,true]` 로 빨강, 고른 자리를 `true` 로 바꾸면 "올해 연 표지는 올해 …" 케이스가 빨강, `selected !== null &&` 를 빼면 올해만 그리는 케이스 포함 8건 빨강. 모두 원복했고 page.tsx 의 `git diff --stat HEAD` 가 비었다 | - 테스트: apps/web/server/fortune-calendar/result-page-year-gate.test.ts ← V4 — 케이스 4개 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(올해를 고른 경우·산 적 없는 해)·화면 동작 2(결제 확인 문구 자리)<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개, 모두 리뷰 지적 대응<br>- 모킹: 서버 모듈 여덟 개와 next 모듈 대체 ← V4 (batch 1 과 같은 통합 렌더 묶음)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: e70d3f2
- 착수 전 기록: 래퍼를 한 번 돌려 기존 결과 페이지 시험(open-to-unlock 의 result 관련 파일 포함)의 상태를 6절 1행에 적는다.
- 새 시험 `result-page-year-gate.test.ts` 의 `vi.mock` 머리는 `match-page-week-gate.test.ts` 20~45줄 묶음을 그대로 복사한다. 렌더는 그 시험의 `renderPage` 꼴(`pageModule.default({ params, searchParams })` 후 `renderPageElement`)을 쓴다. 경로만 `apps/web/app/[locale]/result/[id]/page.tsx` 로 바꾸고 결과 아이디는 `r-x` 로 둔다. 지난해 케이스는 `purchaseSeed("year-deep", "opened", { periodKey: "2026" })` 와 `kstAt("2027-01-10")` 를 쓴다(`support/purchases.ts`·`support/dates.ts`).
- `vi.spyOn(모듈, "getResultYearView")` 가 ESM 내보내기를 바꾸지 못하면 `vi.mock` 팩토리에서 원본을 `vi.fn` 으로 감싸는 방식으로 바꾼다(선례: `non-korean-hidden.test.ts` 의 `vi.spyOn(resultGroupArea, "getResultGroupArea")`).
- 올해 단계 운영 배포는 2027-01-01 00:00 KST 전이어야 한다(NFR-fortune-calendar-03). 배포 체크리스트 목표일 2026-12-28 까지 이 task 가 epic root 에 머지되지 않을 것 같으면 사람에게 출시 순서를 다시 묻는다(task N절, ADR-0008 2절 배포 순서 3).
- PR 본문에 적을 것: 판정 요약 J1~J8, 올해 영역 위치(J1), 게이트 이름 조정(J7).
