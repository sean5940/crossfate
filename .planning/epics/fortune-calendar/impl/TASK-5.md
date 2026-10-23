<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-24
status: active
epic-key: fortune-calendar
task-id: TASK-5
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 상세 자리·이번 주 영역·올해 영역의 공용 컴포넌트와 한국어 문구를 화면 명세대로 둔다

## 판정 요약

- 만드는 것: TASK-0m 이 빈 컨테이너로 둔 `apps/web/components/fortune-calendar/` 스텁 12개를 채운다. `ux-key.ts`·`period-open-state.ts`·`messages.ts` 와 컴포넌트 9개다. 네 화면(01·03·07·09)이 같이 쓰는 사지 않은 표시·열기 전 표시·열어보기·결제 확인 문구·본문 조각과 이번 주·올해 영역을 `data-ux-key` 와 화면 명세 3절 문구대로 그린다. 페이지에 붙이는 일은 TASK-6·8 몫이다.
- 지금 판정할 것: 아래 J1~J5. 모두 화면 명세·ADR 이 비워 둔 곳을 가장 관습적인 쪽으로 정한 것이다. task V 와 어긋나는 결정은 없다.
  - J1. `onOpened` 에 넘기는 값은 응답 JSON 전체(`{status:"opened", body}`)다. ADR-0006 6절 주석은 "응답 body" 라고만 적어 `body` 만 뜻하는지 전체인지 갈린다. 인수 시험 `period-open-area.test.tsx` 가 `toHaveBeenCalledWith(open.opened)` 로 전체를 못박았다. 시험을 따른다. `PeriodDeepArea` 가 `.body` 를 꺼내 쓴다.
  - J2. 그룹 상세 제목(`periodDeepMessagesKo("group-deep", …).title`)은 지금 기간이든 지난 기간이든 `내 기준 그룹 상세` 하나다. 화면 명세 07 의 제목은 정적 한 줄이고 지난해 제목 문구가 없다(`context/TASK-5.md` 8.1). 지난해는 요령 부분 머리말(`<YYYY>년 같이 일하는 요령`)이 맡는다.
  - J3. 사지 않은 자리의 담긴 것 항목은 `view.contents`(서버 `deepOutline`)를 쓴다. `messages.notBought.contents` 는 07(TASK-14)용으로 둔다. 이번 주·올해 항목 이름의 정본이 서버 상수 한 곳이어야 목차와 섹션 제목이 어긋나지 않는다. 두 곳 값이 같음은 시험이 지킨다.
  - J4. `deep_title` 은 `PeriodDeepArea` 가 그린다. `PreOpenBlock`·`NotBoughtBlock` 은 그리지 않는다(ADR-0006 6절 Key 목록에 이 둘의 `deep_title` 이 없다). V3 의 문서 순서(`deep_title` → …)는 `PeriodDeepArea` 를 상태별로 렌더해 확인한다.
  - J5. task V2·V3 의 게이트 태그는 `[static]` 이다. 새 시험 둘은 vitest 로 돌리는 순수 값 대조(`unit`)와 렌더 결과 Key 수집(`widget`)이라 검증 매핑에는 `unit`·`widget` 으로 적었다. `static` 은 소스를 읽어 세는 검사에만 쓴다(`verification-gates.md`). V4 만 `static` 이다.
- 남은 위험: (1) 화면 명세 01 의 로또·섹션 제목 문구는 REQ-fortune-calendar-015 금지 표현 목록이 나오면 다시 대조한다고 명세가 적었다. 표가 바뀌면 `messages.ts` 와 V2 시험이 함께 바뀐다. (2) `PaidNotice` 의 `history.replaceState` 가 Next 16 라우터와 어떻게 맞물리는지는 구현 전에 `apps/web/node_modules/next/dist/docs/` 에서 확인해야 한다(A5). (3) 페이지에 붙은 모습(여백·색)은 TASK-6·8 전에는 눈으로 못 본다. 이 task 의 배치는 시험의 Key·순서·role 로만 검증된다. (4) 인수 시험 TC-fortune-calendar-018 은 `PeriodDeepArea`·`PreOpenBlock` 이 둘 다 채워진 B6 에서 처음 통과한다. (5) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(「검증 기준」에서 V{n} 항목을 못 읽음. task 파일의 `- [ ] V1 [widget]:` 형식이 파서 밖)를 냈다. 판정을 안 한 것이라 통과로 세지 않고 배정 누락·게이트 값(다섯 값만 사용)을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `PeriodProduct` 는 `"week-deep" | "year-deep" | "group-deep"` 세 값이다. `ux-key.ts` 스텁의 반환 타입과 인수 시험의 `OpenCase.product` 가 이 셋을 쓴다. 화면 번호는 01·03·07 이고 결제 화면 번호는 02·04·08 이다(`context/TASK-5.md` 2~9절 Key 표).
- A2: 문구의 정본은 `context/TASK-5.md` 의 01·03·07·09 3절 표다. 화면 명세 표와 UXDR 문장이 다르면 화면 명세를 따르고 다른 자리를 PR 본문에 적는다(task 3절). 이 계획을 쓰며 찾은 차이는 아직 없다. 인수 시험 `CASES.canonical` 의 열기 전 문구 7칸 x 3상품은 정본과 글자까지 같음을 대조했다.
- A3: `periodCheckoutMessagesKo`(결제 화면 02·04·08 문구)와 `PeriodCheckoutBlock` 은 TASK-7 몫이라 건드리지 않는다. `GroupDeepArea`·`GroupTipsArea`·`KeptDeepPanel`·`GroupArea` 등 그룹 스텁(TASK-14)도 건드리지 않는다. 이들이 `PeriodDeepMessages`·`PreOpenBlock` 을 import 하므로 두 타입과 컴포넌트 props 모양은 바꾸지 않는다.
- A4: 컨테이너 대안은 셋이다. (a) 본문을 별도 라우트로 옮기는 안, (b) 모달·바텀시트 안, (c) 같은 자리를 교체하는 안. (a)는 brief 01 `opened` 가 "같은 자리가 페이지 이동 없이 본문으로 바뀌고"라고 적어 배제한다. (b)는 목차와 고지를 읽던 맥락이 끊기고 초점 복귀 규칙이 늘어나 배제한다. (c)를 택한다. 시안 헤더 모양은 근거로 쓰지 않았다.
- A5: `PaidNotice` 는 `useEffect` 에서 `new URL(window.location.href)` 로 `paid` 인자만 지운 뒤 `history.replaceState(window.history.state, "", 경로+검색+해시)` 를 한 번 부른다. 다른 인자(`week`·`year`)는 남긴다. Next 16 이 `replaceState` 를 가로채 `useSearchParams` 와 맞추는지는 구현 전에 Next 문서(`apps/web/node_modules/next/dist/docs/` 의 history API 안내)를 먼저 읽고 확인한다. 서버 컴포넌트가 `searchParams` 로 이미 판정한 문구를 그리므로 지워도 화면은 안 바뀐다.
- A6: 컴포넌트는 `next-intl`·`useTranslations` 를 쓰지 않는다(V4). 문구는 `messages.ts` 의 한국어 상수·함수만 쓴다. 부르는 쪽(페이지)이 `messages` props 로 넘긴다. 주석에도 `i18n` 낱말을 쓰지 않는다. V4 의 `rg` 가 주석까지 센다.
- A7: 지난 기간 항목은 `<a href>` 다(`next/link` 를 쓰지 않는다). `buy_button` 이 ADR 6절에서 이미 `a href=buyHref` 이다. 같은 페이지의 `?week=`·`?year=` 인자 이동은 서버 컴포넌트 재렌더로 충분하다.
- A8: `data-ux-key` 속성 이름은 `components/open-step/ux-key.ts` 의 `UX_KEY_ATTR` 를 import 해 쓴다. 알림 띠 칸 모양은 `components/open-step/notice-style.ts` 의 `NOTICE_BOX_CLASS` 를 import 한다(UXDR-0006: open-to-unlock 과 같은 기준). 둘 다 읽기만 하는 상수라 open-step 동작이 바뀌지 않는다.
- A9: `kst-period.ts` 는 import 가 하나도 없는 순수 모듈이다. `messages.ts` 가 `formatMonthDayKo` 를 런타임 import 해도 클라이언트 번들에 서버 코드가 실리지 않는다. `lotto.ts` 의 `formatLottoLine` 도 같다(`import type` 하나뿐). `deep-content.ts`·`period-deep-view.ts` 는 `server-only` 라 `import type` 으로만 가져온다.

## 2. 영향 파일

모든 경로는 worktree(`.worktrees/wt-fortune-calendar-TASK-5`) 안에서 Read 로 실재를 확인했다. 출처 `read` 는 직접 읽어 찾았다는 뜻이다. 이 task 의 qmd 질의는 빈 결과를 냈다. 파일 좌표는 `context/TASK-0a.md` 6절 목록에서 가져와 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/fortune-calendar/ux-key.ts` | 수정 | `fcKey`·`deepScreenOf`·`checkoutScreenOf`·`openNoticeElement` 를 채우고 속성 객체를 만드는 `fcKeyAttr` 를 더한다 | read |
| `apps/web/components/fortune-calendar/period-open-state.ts` | 수정 | `periodOpenReducer` 를 `openStepReducer` 와 같은 전이로 채운다 | read |
| `apps/web/components/fortune-calendar/messages.ts` | 수정 | `WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`YEAR_MATCH_TITLE_KO`·`periodDeepMessagesKo` 를 채우고 `WEEK_DEEP_TITLES_KO`·`LOTTO_NOTE_KO` 를 더한다. `periodCheckoutMessagesKo` 는 그대로 둔다 | read |
| `apps/web/components/fortune-calendar/PreOpenBlock.tsx` | 수정 | 열기 전 표시와 열어보기 버튼 (요청 한 번, loading, 오류 문구) | read |
| `apps/web/components/fortune-calendar/PeriodDeepArea.tsx` | 수정 | 01·03 상세 자리 (제목, 결제 확인 문구, 상태별 조각, 연 뒤 본문 교체) | read |
| `apps/web/components/fortune-calendar/NotBoughtBlock.tsx` | 수정 | 사지 않은 표시 (소개, 담긴 것 목록, 구매 링크) | read |
| `apps/web/components/fortune-calendar/PaidNotice.tsx` | 수정 | 결제 확인 문구와 `paid` 인자 걷기 | read |
| `apps/web/components/fortune-calendar/DeepBody.tsx` | 수정 | 열린 본문 (week 3섹션, year N섹션)과 첫 섹션 제목 초점 | read |
| `apps/web/components/fortune-calendar/PastPeriodList.tsx` | 수정 | 지난 기간 목록과 고른 항목 `aria-current` | read |
| `apps/web/components/fortune-calendar/WeekArea.tsx` | 수정 | 01 이번 주 영역 | read |
| `apps/web/components/fortune-calendar/YearArea.tsx` | 수정 | 03 올해 영역 | read |
| `apps/web/components/fortune-calendar/YearMatchLine.tsx` | 수정 | 01 그해 궁합 제목과 문장 | read |
| `apps/web/components/fortune-calendar/__tests__/ux-key.test.ts` | 신규 | Key 문자열과 상품 -> 화면 번호 매핑 시험 (node 환경) | read |
| `apps/web/components/fortune-calendar/__tests__/period-open-state.test.ts` | 신규 | 전이표 시험 (node 환경) | read |
| `apps/web/components/fortune-calendar/__tests__/messages.test.ts` | 신규 | V2: 칸마다 정본 문구와 글자 그대로 대조 | read |
| `apps/web/components/fortune-calendar/__tests__/area-components.test.tsx` | 신규 | WeekArea·YearArea·YearMatchLine 의 Key·순서 시험 (jsdom) | read |
| `apps/web/components/fortune-calendar/__tests__/deep-pieces.test.tsx` | 신규 | PaidNotice·NotBoughtBlock·DeepBody·PastPeriodList 시험 (jsdom) | read |
| `apps/web/components/fortune-calendar/__tests__/pre-open-block.test.tsx` | 신규 | PreOpenBlock 단독 시험 (jsdom) | read |
| `apps/web/components/fortune-calendar/__tests__/period-deep-area.test.tsx` | 신규 | V3: 상태별 렌더의 `data-ux-key` 가 Key 표 안에 있고 문서 순서가 맞는지 시험 (jsdom) | read |
| `apps/web/components/fortune-calendar/__tests__/no-i18n-import.test.ts` | 신규 | V4: 컴포넌트 소스에 `useTranslations`·`next-intl`·`i18n` 이 없음을 파일을 읽어 센다 (node 환경) | read |

읽기만 하는 파일 (수정 금지):

- `test/acceptance/fortune-calendar/period-open-area.test.tsx` 는 V1 인수 시험이다. import 경로·export 이름·props 의 정본이다.
- 그 지원 모듈 `test/acceptance/fortune-calendar/support/shared.ts`·`widget-helpers.ts` 와 `integration_test/acceptance/fortune-calendar/support/key-check.ts`
- 참고 구현 `apps/web/components/open-step/{OpenStepReport,OpenedReport,open-step-state,ux-key,notice-style}.ts(x)`
- 타입과 순수 함수를 읽는 `apps/web/server/fortune-calendar/{period-deep-view,deep-content,match-week-view,result-year-view,kst-period,lotto,weekly-content}.ts`

**손대지 말 것**

- `apps/web/components/open-step/**` 와 그 `ux.open_to_unlock.*` Key. 같은 전환을 `fortune-calendar` 쪽에 따로 둔다.
- `**/acceptance/**` 인수 시험 전부
- `PeriodCheckoutBlock.tsx`·`periodCheckoutMessagesKo`·`__tests__/period-screens.tsx` (TASK-7)
- 그룹 스텁 `Group*.tsx`·`KeptDeepPanel.tsx`·`JoinForm.tsx`·`NoGroupNotice.tsx`·`group-messages.ts`·`group-action-state.ts` (TASK-14)
- `apps/web/server/**`

### 인수 시험이 요구하는 계약 (TC-fortune-calendar-018)

| 항목 | 요구 |
|---|---|
| import | `PeriodDeepArea`·`PreOpenBlock`(각 `@/components/fortune-calendar/<이름>`)과 `periodDeepMessagesKo`(`…/messages`) `periodOpenReducer`(`…/period-open-state`) `deepScreenOf`·`openNoticeElement`(`…/ux-key`). `fcKey` 는 `widget-helpers.ts` 가 import 한다 |
| 화면 | `deepScreenOf`: week-deep 01 / year-deep 03 / group-deep 07. `openNoticeElement`: group-deep 만 `open_notice` |
| Key 쌍 | 인수 시험 `KEY_PAIRS` 19개가 `fcKey(screen, element)` 와 `ux.fortune_calendar.<NN>.<element>` 로 글자 그대로 같다 |
| 문구 | `periodDeepMessagesKo(product, periodKey, true).preOpen` 은 7칸(`tocHeading`·`preOpenNotice`·`openNotice`·`openButton`·`opening`·`errorServer`·`errorOffline`)만 갖는다. 세 상품 정본과 `toEqual` 이라 칸이 더 있으면 실패한다 |
| props 07 | `<PreOpenBlock screen="07" product="group-deep" toc messages={messages.preOpen} request onOpened />`. 제네릭 `B`. `endpoint` 생략 |
| props 01·03 | `<PeriodDeepArea view={{kind:"pre_open", product, subjectId, periodKey, toc}} messages={periodDeepMessagesKo(...)} buyHref="/ko/checkout" />` |
| 고지 | `notice` 요소(`anyone_opens_notice`/`open_notice`)가 열어보기 버튼의 `previousElementSibling` 이다. 문구는 `openNotice` |
| 목차 | `toc_item` 문서 순서의 `textContent.trim()` 이 `toc` 배열과 같다 |
| loading | 같은 버튼을 네 번 눌러도 `fetch` 1회. 버튼 `disabled` 와 `aria-busy="true"`. 버튼 자손 `open_progress` 는 `role="status"` 이고 `textContent` 가 `opening` 과 정확히 같다 (회전 표시는 `aria-hidden` 이고 글자가 없어야 한다) |
| 요청 | 주소에 `/api/fortune-calendar/open` 포함. `method:"POST"`. 본문 JSON 이 `request` 와 `toEqual`. `periodOpenReducer({phase:"loading"},{type:"press"})` 는 `{phase:"loading"}` |
| 성공 01·03 | `deep_area` 하나. `section_title` 1개 이상. 첫 `section_title` 이 `tabindex="-1"` 이고 `document.activeElement` |
| 성공 07 | `onOpened` 가 응답 JSON 전체로 한 번 불린다 (J1) |
| 실패 | 500 응답과 `fetch` reject 모두 `open_error` 가 `role="alert"` 이고 버튼 뒤에 선다. 문구는 각각 `errorServer`·`errorOffline`. 버튼 `disabled` 는 거짓. 50ms 뒤에도 `fetch` 1회 |

## 3. Commit 로드맵

배치마다 검증 명령은 맨 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 를 쓴다. format·install·test·typecheck·lint·build 를 이 래퍼가 다 돈다. 테스트 러너·analyze 를 직접 부르거나 감싸지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 말고 자가검증 기록과 보고서에 옮긴다. 아래 "검증" 칸의 시험 파일 지정은 그 배치가 새로 쓰는 시험을 가리키며 실행은 래퍼가 한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | Key 만들기와 열어보기 상태 전이 | `components/fortune-calendar/ux-key.ts` / `period-open-state.ts` / `__tests__/ux-key.test.ts` / `__tests__/period-open-state.test.ts` | 판정 순서(전이표)와 상품 -> 화면 매핑을 새로 쓰므로 두 시험이 이 batch 에서 생긴다. 전이: `idle`·`error`·`offline` 의 press 는 `loading` 으로 간다. `loading` 의 press 는 같은 상태다. `succeeded`·`server_failed`·`network_failed` 는 `loading` 일 때만 받는다 (`idle` 에 늦게 온 `succeeded` 는 무시). 매핑: 세 상품 x (deep 화면, checkout 화면, 고지 요소 이름). `fcKey` 가 인수 시험 `KEY_PAIRS` 19개와 같음. 래퍼 |
| 2 | 한국어 문구 상수 | `components/fortune-calendar/messages.ts` / `__tests__/messages.test.ts` | V2. 칸마다 `context/TASK-5.md` 01·03·07·09 3절 표와 글자 그대로. 틀 자리는 예시 값으로 채워 대조한다. 단위 변환(날짜 -> `M월 D일`)을 쓰므로 월 한 자리·두 자리(`9월 28일`·`10월 5일`)와 연도(`2027년 1월 1일`)를 시험에 넣는다. 인수 시험의 `preOpen` 7칸 `toEqual` 도 같은 파일에서 한 번 더 본다. 래퍼 |
| 3 | 이번 주·올해 영역과 그해 궁합 한 줄 | `WeekArea.tsx` / `YearArea.tsx` / `YearMatchLine.tsx` / `__tests__/area-components.test.tsx` | V3 (01 week_area 이하, 03 year_area 이하, year_match 둘). 시험은 `data-ux-key` 문서 순서와 문구를 본다. `YearMatchLine` 이 6축 점수 바로 앞 형제로 놓일 단일 루트인지도 본다. 래퍼 |
| 4 | 본문·결제 확인·지난 기간·사지 않은 표시 | `PaidNotice.tsx` / `NotBoughtBlock.tsx` / `DeepBody.tsx` / `PastPeriodList.tsx` / `__tests__/deep-pieces.test.tsx` | V3 (해당 Key). 화면 동작 판정 둘을 새로 쓴다. `PaidNotice` 는 `replaceState` 로 `paid` 만 걷고 다른 인자를 남긴다 (`?week=2026-10-05&paid=week:2026-10-12` -> `?week=2026-10-05`). `PastPeriodList` 는 빈 목록이면 null 이고 `selected` 항목에만 `aria-current="true"` 를 단다. `DeepBody` 는 week 의 `lotto_line` 5개 순서가 `body.sections.lotto` 순서와 같고 첫 `section_title` 만 `focusFirst` 에서 초점을 받는다. 래퍼 |
| 5 | 열기 전 표시와 열어보기 버튼 | `PreOpenBlock.tsx` / `__tests__/pre-open-block.test.tsx` | V3 (네 화면 값으로 렌더한 Key와 문서 순서)와 V1 의 일부. 화면 동작 판정을 새로 쓴다. 네 번 눌러도 `fetch` 1회. `disabled`·`aria-busy`·`open_progress`. 500·reject 오류 문구와 재시도 가능. 자동 재전송 없음. 응답 꼴이 `{status:"opened", body}` 가 아니면 서버 오류 문구. 래퍼 |
| 6 | 이번 주·올해 상세 자리 | `PeriodDeepArea.tsx` / `__tests__/period-deep-area.test.tsx` | V1 (래퍼가 도는 `test` 에 인수 시험 `period-open-area.test.tsx` 가 포함된다. TC-fortune-calendar-018 통과를 래퍼 결과로 확인), V3. 시험은 상태 `not_bought`·`pre_open`·`opened` x 상품 week/year x `showPaidNotice` 유무로 렌더한 `data-ux-key` 전부가 Key 표 안인지 본다. `NotBoughtBlock`·`PreOpenBlock` 문서 순서가 V3 원문 순서와 같은지 본다. 연 뒤 `deep_area` 가 하나이고 `toc`·`open_button` 이 사라졌는지 본다. 래퍼 |
| 7 | i18n 제공자 의존 금지 확인 | `__tests__/no-i18n-import.test.ts` | V4. 컴포넌트 디렉터리의 `.test.` 아닌 `*.ts`·`*.tsx` 소스를 읽어 `useTranslations`·`next-intl`·`i18n` 일치가 0줄임을 단언한다. B1~B6 의 주석도 잡는다. 마지막으로 래퍼 전체를 다시 돌려 V5 를 닫는다 |

### 구현 요약 (워커가 따를 모양)

- **ux-key.ts**: `fcKey` 는 `ux.fortune_calendar.${screen}.${element}` 를 낸다. `fcKeyAttr(screen, element)` 는 `{ [UX_KEY_ATTR]: fcKey(...) }` 를 낸다. `deepScreenOf`·`checkoutScreenOf` 는 `switch` 로 세 상품을 모두 덮는다. 상품이 늘면 컴파일이 깨지도록 `never` 검사를 둔다. `openNoticeElement` 는 `group-deep` 만 `open_notice` 다.
- **period-open-state.ts**: `openStepReducer` 와 같은 `switch` 다. `opened` 에서 `press` 는 상태를 그대로 돌려준다.
- **PreOpenBlock.tsx**: `OpenStepReport` 를 참고한다. `"use client"` 에 `useReducer(periodOpenReducer, {phase:"idle"})` 와 `useRef` 잠금을 둔다.
  - `open()` 은 잠금이 걸려 있으면 바로 끝낸다. 아니면 잠금을 걸고 `press` 를 보낸 뒤 `fetch(endpoint ?? "/api/fortune-calendar/open", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify(request)})` 를 부른다.
  - `fetch` 가 reject 되면 `network_failed` 다. `response.ok` 이고 JSON 이 `{status:"opened", body: 객체}` 꼴이면 `succeeded` 를 보낸 뒤 `props.onOpened(parsed as B)` 를 부른다. 확인한 최소 꼴만 `as B` 로 좁히고 이유를 주석에 적는다. 그 밖은 `server_failed` 다. 잠금은 `finally` 에서 푼다.
  - `phase === "opened"` 면 `null` 을 돌려준다 (부모가 같은 자리를 바꾼다).
  - 렌더는 `<>` 조각이다. `h3 toc_heading` → `ol toc > li toc_item` → `p pre_open_notice`(`NOTICE_BOX_CLASS`) → `p openNoticeElement(product)`(`NOTICE_BOX_CLASS`) → `button open_button` → (`p open_error role="alert"`) 순서다. `open_progress` 는 버튼 안 `span role="status"` 이고 글자는 `opening` 만 담는다. 회전 표시는 `aria-hidden` 빈 `span` 이다.
- **PeriodDeepArea.tsx**: `"use client"`. `useState<PeriodDeepBody | null>(null)` 에 연 본문을 둔다. 컨테이너 `section deep_area` 안에 `h2 deep_title`(`messages.title`)을 두고 그 뒤에 조건부로 `PaidNotice` 를 둔다 (`showPaidNotice` 이고 `view.kind !== "not_bought"` 일 때). 그 뒤는 상태별이다.
  - `not_bought`: `NotBoughtBlock` 에 `messages={{...messages.notBought, contents: view.contents}}` 를 준다 (J3).
  - `pre_open`: 열린 본문이 없으면 `PreOpenBlock`(`request={{product, subjectId, periodKey}}`). `onOpened` 는 `.body.product` 가 `view.product` 와 같을 때만 저장한다. 열린 본문이 있으면 `DeepBody focusFirst` 를 그린다.
  - `opened`: `DeepBody` (초점 이동 없음).
  - 같은 인스턴스에 다른 `view` 가 들어오는 경우는 페이지가 `key={periodKey}` 를 주어 새로 마운트하게 한다 (Notes).
- **NotBoughtBlock / PaidNotice / PastPeriodList**: Key 순서와 모양은 아래 UI 명세 표와 `context/TASK-5.md` Key 표대로다. `PaidNotice` 의 `useEffect([], …)` 는 `paid` 인자만 걷는다 (A5). `PastPeriodList` 는 항목이 비면 null 이고 `selected` 와 `periodKey` 가 같은 항목에만 `aria-current="true"` 를 단다.
- **DeepBody.tsx**: 훅이 없다. 초점은 모듈 수준의 고정 함수 `focusElement(el) { el?.focus() }` 를 첫 `section_title` 의 `ref` 로 줄 때만 일어난다 (`focusFirst`). 매 렌더 새 함수를 만들면 재렌더마다 초점이 다시 당겨진다. 모든 섹션 제목에 `tabIndex={-1}` 을 단다. week 는 `article` 3개 (상세 풀이 `deep_reading` / 데이트 코스 `date_course`=`dateCourse.text` / 로또 `lotto_lines` 안 `lotto_line` x5=`formatLottoLine` 과 아래 `lotto_note`)이고 섹션 제목은 `WEEK_DEEP_TITLES_KO` 에서 온다. year 는 섹션마다 `section_title` + `section_body` 다.
- **WeekArea / YearArea / YearMatchLine**: `WeekArea` 는 `view.weekRange`·`view.line`·`messages.nextChange(view.nextChange)` 를 쓴다. `YearArea` 는 `view.year`·`view.fortune`·`messages.nextChange(view.nextChangeYear)` 를 쓴다. `YearMatchLine` 은 단일 루트 `section` 안에 두 요소를 둔다.
- **messages.ts**: 주 키는 `formatMonthDayKo(periodKey)` 로 `M월 D일` 을 만들고 해 키는 `Number(periodKey)` 다. week title 은 `isCurrent` 가 거짓이면 `M월 D일 주 상세` 다. `pastItem` 은 week 면 `M월 D일 주` 이고 나머지는 `YYYY년` 이다. `pastHeading` 은 week `지난 주 상세` / year `지난해 올해 상세` / group `지난해 같이 일하는 요령` 이다.

### 디자인/UI 명세

| 요소 (Key 요소 이름) | 태그 | 모양 (Tailwind 토큰은 `open-step` 컴포넌트와 같은 값) | 접근성 |
|---|---|---|---|
| `week_area` / `year_area` 컨테이너 | `section` | `mt-8` | 영역 제목은 `h2` |
| `week_title` / `year_title` / `deep_title` | `h2` | `font-display text-2xl font-bold break-keep` | 제목 계층 `h2` |
| `week_range` / `weekly_line` / `year_fortune` | `p` | `text-[15px] leading-relaxed break-keep` (줄 운세는 `text-base`) | - |
| `next_change_notice` / `home_screen_notice` | `p` | `text-[14px] text-[var(--color-muted)] break-keep` | - |
| `deep_area` | `section` | `mt-12` | - |
| `paid_notice` | `p` | `NOTICE_BOX_CLASS` + `mt-4` | `role="status"` |
| `deep_intro` | `p` | `text-[15px] leading-relaxed break-keep` | - |
| `contents` / `contents_item` | `ul` / `li` | `list-disc` 카드 칸 (`rounded-2xl border bg-card`) | 누를 수 없음 (링크·버튼 아님) |
| `buy_button` | `a` | `flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-bold text-[var(--color-ink)]` | 높이 56px (모바일 44px 이상). 포커스 링 유지 |
| `toc_heading` | `h3` | `font-display text-xl font-bold break-keep` | - |
| `toc` / `toc_item` | `ol` / `li` | `OpenStepReport` 의 목차 칸과 같다 | - |
| `pre_open_notice` / `anyone_opens_notice` / `open_notice` | `p` | `NOTICE_BOX_CLASS` (굵은 본문 크기. 왼쪽 색 띠). 고지는 버튼 바로 앞 형제 | 색만으로 구분하지 않고 글자로 말한다 |
| `open_button` | `button type="button"` | `h-14 w-full … disabled:opacity-50` | `disabled` / `aria-busy`. 포커스 링 유지 |
| `open_progress` | `span` | 버튼 안. 회전 표시는 `motion-reduce:animate-none` | `role="status"` |
| `open_error` | `p` | `text-[14px] font-semibold text-[var(--color-split)]` | `role="alert"`. 버튼 바로 아래 |
| `section_title` | `h3` | `font-display text-xl font-bold break-keep` | 전부 `tabIndex={-1}`. 첫째만 초점 |
| `deep_reading` / `date_course` / `section_body` | `p` | `text-[15px] leading-relaxed whitespace-pre-line break-keep` | - |
| `lotto_lines` / `lotto_line` | `ol` / `li` | 줄마다 ` · ` 로 이은 글 (공 모양·색 구분 없음, UXDR-0006). 문서 순서가 생성 순서 | - |
| `lotto_note` | `p` | `text-[14px] text-[var(--color-muted)]` | - |
| `past_*` / `*_heading` / `*_item` | `section` / `h3` / `a` | 항목은 탭 영역 44px 이상 (`min-h-11 items-center`) | 고른 항목 `aria-current="true"` |
| `year_match_title` / `year_match_line` | `h3` / `p` | 제목 `font-display text-xl`. 문장 `text-[15px]` | - |

`ui-guidelines.md` 기준을 따른다. 모바일 기본이다. 탭 영역은 44px 이상이다. 포커스 링을 지우지 않는다. 색만으로 상태를 알리지 않는다. 시안 대조(375·768·1440 폭 캡처)는 페이지에 붙는 TASK-6·8 의 몫이다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 6 | widget | `test/acceptance/fortune-calendar/period-open-area.test.tsx` 의 TC-fortune-calendar-018. 세 상품(week-deep 01 / year-deep 03 / group-deep 07)에서 `deepScreenOf`·`openNoticeElement` 와 고지가 버튼 앞 형제인지 본다. 버튼을 네 번 눌러 `fetch` 1회와 `disabled`·`aria-busy="true"`·`open_progress`(`role="status"`)를 본다. 성공 뒤 01·03 은 `deep_area` 하나에서 첫 `section_title` 초점(`tabindex="-1"`)을 07 은 `onOpened(응답 전체)` 를 본다. 500·reject 는 `open_error`(`role="alert"`) 문구가 서로 다르고 50ms 뒤에도 `fetch` 1회인지 본다. B1(Key·reducer) B2(문구) B5(PreOpenBlock)가 선행이고 B6 에서 처음 통과한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-018 이 통과한다. 세 상품에서 화면 번호·고지 Key(`anyone_opens_notice`·`open_notice`)가 맞고, 누르는 순간 `disabled`·`aria-busy="true"`·`open_progress`, 지연 중 세 번 더 눌러도 `fetch` 1회, 성공 뒤 첫 `section_title` 초점, 500·reject 의 `open_error` 문구가 서로 다르고 자동 재전송이 없다. |
| V1 | 5 | widget | `__tests__/pre-open-block.test.tsx`. 07 PreOpenBlock 단독으로 지연 `fetch` 를 네 번 눌러 1회, 500·reject 문구, 재시도 가능을 본다 | V1 부분 시험 (최종 통과는 B6). 문구는 위 V1 행과 같다 |
| V2 | 2 | unit | `__tests__/messages.test.ts`. `WEEK_AREA_MESSAGES_KO`·`YEAR_AREA_MESSAGES_KO`·`YEAR_MATCH_TITLE_KO`·`periodDeepMessagesKo`(3상품 x 지금/지난 기간)의 모든 칸을 `context/TASK-5.md` 01·03·07·09 3절 표 문구(틀 자리는 예시 값으로 채움: 10월 12일 주 / 10월 5일 주 / 2026·2027년)와 `toBe` 로 글자 대조한다. 대조한 칸 목록(칸 이름 -> 표의 자리)을 PR 본문에 싣는다 | 새 비인수 단위 테스트가 `messages.ts` 의 칸마다 `context/TASK-5.md` 01·03·07·09 3절 표의 문구(틀 자리는 예시 값으로 채워)와 글자 그대로 같음을 확인하고 통과한다. 대조한 칸 목록을 PR 본문에 싣는다. |
| V3 | 3 | widget | `__tests__/area-components.test.tsx`. WeekArea·YearArea·YearMatchLine 렌더 결과의 `data-ux-key` 가 01·03 Key 표 안인지 본다. 문서 순서는 week_title → week_range → weekly_line → next_change_notice → home_screen_notice 와 year_title → year_fortune → next_change_notice → home_screen_notice | 새 비인수 단위 테스트가 이 task 의 컴포넌트를 각 상태로 렌더했을 때 나오는 `data-ux-key` 값 전부가 `context/TASK-5.md` 의 01·03·07·09 Key 표 안에 있음과, `NotBoughtBlock`·`PreOpenBlock` 의 문서 순서가 ADR-0006 2절 컴포넌트 부연(`deep_title` → `deep_intro` → `contents` → `buy_button`, `deep_title` → (`paid_notice`) → `toc_heading` → `toc` → `pre_open_notice` → 고지 → `open_button` → (`open_error`))과 같음을 확인하고 통과한다. |
| V3 | 4 | widget | `__tests__/deep-pieces.test.tsx`. PaidNotice·NotBoughtBlock·DeepBody·PastPeriodList 를 01·03·07·09 화면 값으로 렌더해 Key 가 표 안인지 본다. 01 은 `past_weeks`·`past_week_item`, 03·07 은 `past_years`·`past_year_item` 이다 | V3 문구는 위 V3 행과 같다 |
| V3 | 5 | widget | `__tests__/pre-open-block.test.tsx`. 01·03·07·09 네 화면 값으로 렌더해 Key 가 표 안인지 본다. 문서 순서는 `toc_heading` → `toc` → `pre_open_notice` → 고지 → `open_button` → (`open_error`) | V3 문구는 위 V3 행과 같다 |
| V3 | 6 | widget | `__tests__/period-deep-area.test.tsx`. 상태 `not_bought`·`pre_open`·`opened` 와 `showPaidNotice` 유무와 상품 week/year 로 렌더해 모든 `data-ux-key` 가 01·03 Key 표 안인지 본다. `not_bought` 순서는 `deep_title` → `deep_intro` → `contents` → `buy_button` 이다. `pre_open` 순서는 `deep_title` → (`paid_notice`) → `toc_heading` → `toc` → `pre_open_notice` → 고지 → `open_button` → (`open_error`) 이다. Key 표는 `context/TASK-5.md` 4절 표를 시험 파일 안에 리터럴 집합으로 옮겨 둔다 | V3 문구는 위 V3 행과 같다 |
| V4 | 7 | static | `__tests__/no-i18n-import.test.ts` 가 `components/fortune-calendar` 의 `.test.` 아닌 소스를 읽어 `useTranslations`·`next-intl`·`i18n` 일치 0줄을 단언한다 (`rg -n "useTranslations\|next-intl\|i18n" apps/web/components/fortune-calendar --glob '!**/*.test.*'` 와 같은 범위) | `rg -n "useTranslations|next-intl|i18n" apps/web/components/fortune-calendar --glob '!**/*.test.*'` 출력이 0줄이다(클라이언트 컴포넌트는 i18n 제공자에 기대지 않는다, ADR-0006 2절 문구). |
| V5 | 7 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 가 install·test·typecheck·lint·build 를 돌려 모두 종료 코드 0 이다. `GATE_REPEAT_STOP` 줄이 나오면 더 고치지 않고 보고서에 옮긴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- 리스크 1: 공용 심볼 fan-in. graphify skip 사유는 이 worktree 에 `.planning/graphify-out` 이 없고 graphify MCP 가 worktree 에서 hook 으로 막히기 때문이다.
  - 대신 `apps/web/components/fortune-calendar` 한 디렉터리를 단일 패턴 Grep 으로 셌다. `./messages` import 는 9곳이다 (`WeekArea`·`YearArea`·`PreOpenBlock`·`NotBoughtBlock`·`PeriodDeepArea`·`PeriodCheckoutBlock`·`GroupDeepArea`·`GroupTipsArea`·`KeptDeepPanel`). 모두 `import type` 이다.
  - 컴포넌트끼리 `./ux-key`·`./period-open-state`·`./PreOpenBlock` 을 부르는 곳은 아직 0이다. 이 task 가 처음 잇는다. 외부 caller 는 `test/acceptance/fortune-calendar/support/widget-helpers.ts` 의 `fcKey` 와 인수 시험들이다.
  - caller 0 의 대조군으로 `./messages` 를 같은 Grep 에 넣어 9건이 잡힌다는 것을 확인했다.
  - caller 가 5곳을 넘는 `messages` 는 `PeriodDeepMessages`·`PreOpenMessages`·`NotBoughtMessages` 인터페이스를 고치지 않고 export 만 더하는 것이 호환 전략이다.
- 리스크 2: 문구가 한 글자라도 어긋나면 사용자에게 그대로 보인다. 대응: V2 시험 리터럴은 구현을 보지 않고 `context/TASK-5.md` 에서 옮기고 인수 시험 `CASES.canonical`(독립 사본)과도 7칸을 맞춘다.
- 리스크 3: `PreOpenBlock` 은 `{status:"opened", body: 객체}` 만 확인하고 `B` 로 좁힌다. 서버 계약(`OpenPeriodDeepResult`)이 꼴을 보장하므로 `body.product` 불일치는 시험으로 만들지 않는다.
- 리스크 4: `history.replaceState` 가 Next 16 라우터와 충돌할 수 있다 (A5). 대응: 구현 전 문서 확인. 시험은 jsdom 의 `window.location` 결과 주소만 단언한다.
- 리스크 5: TASK-6·8·14 가 같은 파일을 이어서 쓴다. props 모양을 고정하고 (A3) `WEEK_DEEP_TITLES_KO`·`LOTTO_NOTE_KO` 이름을 바꾸지 않는다 (`lotto-copy.ts` 가 import 할 수 있게).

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
| 1 | 이 batch 에 매핑된 V 없음(V1 은 B6 에서 인수 시험 통과). 선행 조각 전이표·화면 매핑을 unit 두 파일로 확인, 래퍼 green | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 Grep 으로 `./ux-key`·`./period-open-state` 를 부르는 컴포넌트 0곳(스텁이 시그니처를 그대로 두었고 export 이름·타입 변경 없음, 추가는 `fcKeyAttr` 하나) | 성공 응답의 `loading` 가드를 지우자 `period-open-state.test.ts` 의 "idle 상태에 늦게 온 성공 응답은 무시한다"가 `expected { phase: 'opened' } to be { phase: 'idle' }` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green | 테스트: ux-key.test.ts ← 매핑 선행 조각 — 케이스 4개 / 단위 변환 0·판정 순서 0·화면 동작 4 (Key 문자열·상품별 화면 번호·고지 요소 분기)<br>테스트: period-open-state.test.ts ← V1 선행 조각 — 케이스 7개(it.each 3칸 포함) / 판정 순서 7<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 충족 · unit apps/web/components/fortune-calendar/__tests__/messages.test.ts (재조정: 매핑 표의 unit 그대로, 변경 없음). 래퍼 green | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 Grep 으로 messages.ts 의 export 를 본 결과 `PeriodDeepMessages`·`PreOpenMessages`·`NotBoughtMessages`·`periodCheckoutMessagesKo` 시그니처 불변, 추가는 `WEEK_DEEP_TITLES_KO`·`LOTTO_NOTE_KO` 둘뿐(import 하는 컴포넌트 9곳은 모두 import type 이라 영향 없음) | `pastItem` 의 `formatMonthDayKo(key)` 를 `key` 로 바꾸자 "지난 주 항목은 월이 한 자리든 두 자리든 날짜 뒤에 주가 붙는다"가 `expected '2026-10-05 주' to be '10월 5일 주'` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green(tree 해시가 첫 green 과 같음) | 테스트: messages.test.ts ← V2 — 케이스 11개 / 경계값 0·단위 변환 3·판정 순서 0·null 빈값 0·화면 동작 0 (나머지 8개는 표의 문구를 글자 대조하는 값 대조라 다섯 종류 밖이나 V2 가 요구함)<br>테스트 이름: 제목 11개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 11개 = 케이스 11개, 모두 V2 대응. 단위 변환(날짜 -> M월 D일) 케이스는 월 한 자리·두 자리·연도 포함<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 중 영역 컴포넌트 몫 충족 · widget apps/web/components/fortune-calendar/__tests__/area-components.test.tsx (WeekArea·YearArea·YearMatchLine 의 data-ux-key 가 01·03 Key 표 안, 문서 순서 일치). NotBoughtBlock·PreOpenBlock 순서 몫은 B4·B5·B6. 래퍼 green | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 export 이름·props 인터페이스(WeekAreaProps·YearAreaProps·YearMatchLineProps)를 바꾸지 않았고 스텁의 빈 div 를 채우기만 했다. 이 컴포넌트를 import 하는 곳은 아직 0곳(페이지는 TASK-6·8) | `YearArea` 의 `messages.nextChange(view.nextChangeYear)` 를 `view.year` 로 바꾸자 "올해와 다음 해가 다르면 제목에는 올해가, 새해 안내에는 다음 해가 나온다"가 `expected '올해 운세는 2026년 1월 1일에 바뀌어요.' to be '올해 운세는 2027년 1월 1일에 바뀌어요.'` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green(tree 해시가 첫 green 과 같음) | 테스트: area-components.test.tsx ← V3 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 5 (Key 순서·표 소속 3, 다음 날짜·연도 필드 연결 2)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V3 중 PaidNotice·NotBoughtBlock·DeepBody·PastPeriodList 몫 충족 · widget apps/web/components/fortune-calendar/__tests__/deep-pieces.test.tsx (01·03·07 렌더의 data-ux-key 전부가 Key 표 안, NotBoughtBlock 순서 deep_intro → contents → buy_button). PreOpenBlock 순서 몫은 B5·B6(deep_title 포함 순서는 PeriodDeepArea 를 렌더하는 B6). 래퍼 green | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 export 이름·props 인터페이스(PaidNoticeProps·NotBoughtBlockProps·DeepBodyProps·PastPeriodListProps)를 바꾸지 않았고 스텁 본문만 채움. 이 네 컴포넌트를 import 하는 곳은 아직 0곳(PeriodDeepArea 는 B6) | `PastPeriodList` 의 `item.periodKey === selected` 를 `selected !== undefined` 로 바꾸자 "이번 주 화면에서 두 번째 항목을 고르면 그 항목에만 aria-current 가 붙는다"가 `expected [ 'true', 'true' ] to deeply equal [ null, 'true' ]` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green | 테스트: deep-pieces.test.tsx ← V3 — 케이스 15개(it.each 3칸·2칸 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 13 (null 빈값은 paid 만 있는 주소와 빈 목록, 나머지는 paid 인자 걷기·문서 순서와 표 소속·구매 링크·로또 줄 순서·초점·aria-current)<br>테스트 이름: 제목 15개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 15개 = 케이스 15개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 중 PreOpenBlock 몫 충족 · widget apps/web/components/fortune-calendar/__tests__/pre-open-block.test.tsx (01·03·07·09 렌더의 data-ux-key 순서 toc_heading → toc → toc_item x3 → pre_open_notice → 고지 → open_button 이 표와 같고 고지가 버튼 바로 앞 형제). V1 부분 충족 · 같은 파일 (07 단독으로 네 번 눌러 fetch 1회·disabled·aria-busy·open_progress, 500·reject 문구가 다름, 오류 뒤 재시도, 자동 재전송 없음, onOpened 에 응답 전체). deep_title 포함 순서와 인수 시험 TC-fortune-calendar-018 통과는 B6. 래퍼 green | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 PreOpenBlock 의 export 이름·props 인터페이스(PreOpenBlockProps)를 바꾸지 않았고 스텁 본문만 채웠다. 이 컴포넌트를 import 하는 곳은 인수 시험과 TASK-14 그룹 스텁뿐이고 둘 다 기존 props 모양 그대로 | 응답 꼴 검사에서 `status === "opened"`·`body` 객체 확인을 `"status" in parsed` 하나로 줄이자 "200 으로 답해도 본문이 opened 꼴이 아니면 서버 오류 문구가 나오고 onOpened 는 불리지 않는다"가 `expected null not to be null` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green(tree 해시가 첫 green 과 같음). `useRef` 잠금 제거는 시도하지 않았다: 버튼이 `disabled` 로 바뀐 뒤 클릭은 React 가 막아 이 시험에서는 잠금만 빼서는 빨개지지 않는다고 판단했다(잠금은 재렌더 전 연타용이고 시험은 act 가 렌더를 마친 뒤 누른다) | 테스트: pre-open-block.test.tsx ← V3·V1 — 케이스 10개(it.each 4칸 포함) / 경계값 0·단위 변환 0·판정 순서 4·null 빈값 1·화면 동작 5 (판정 순서는 4화면 Key 순서, null 빈값은 opened 꼴이 아닌 200 응답, 나머지는 연타 1회·500 문구·끊김 문구·재시도·성공 인자)<br>테스트 이름: 제목 10개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 10개(it.each 4칸은 한 시나리오의 화면별 값이라 시나리오로는 1개), 모두 V1·V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · widget test/acceptance/fortune-calendar/period-open-area.test.tsx (맨 명령 `corepack pnpm test test/acceptance/fortune-calendar/period-open-area.test.tsx` 1 file 1 test passed, TC-fortune-calendar-018 통과). V3 충족 · widget apps/web/components/fortune-calendar/__tests__/period-deep-area.test.tsx (not_bought·pre_open·opened x week/year x showPaidNotice 유무의 data-ux-key 전부가 01·03 Key 표 안, not_bought 순서 deep_area → deep_title → deep_intro → contents → contents_item x3 → buy_button, pre_open 순서 deep_title → (paid_notice) → toc_heading → toc → toc_item x3 → pre_open_notice → anyone_opens_notice → open_button, 열린 뒤 deep_area 하나·toc·open_button 없음). 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=b129452 tree=7220ebe0` | skip: 이 worktree 에 graph.json 이 없고 MCP 가 막힘. 대신 PeriodDeepAreaProps 의 이름·필드를 바꾸지 않고 스텁 본문만 채움. 이 컴포넌트를 import 하는 곳은 인수 시험뿐(페이지는 TASK-6·8). 앞 batch 컴포넌트는 수정하지 않음 | `showPaidNotice && view.kind !== "not_bought"` 에서 `view.kind` 조건을 빼자 "결제 복귀 요청이어도 사지 않은 자리에는 결제 확인 문구가 나오지 않는다"가 `expected <p …(3)></p> to be null` 로 실패(GATE_VERIFY_RESULT=red). 되돌린 뒤 green(tree 해시가 첫 green 과 같음) | 테스트: period-deep-area.test.tsx ← V3·V1 — 케이스 13개(it.each 포함) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 10 (상태별 Key 표 소속·순서 7, 결제 확인 문구 게이트 1, 연 뒤 본문 교체 1, 연 상태 렌더 1 중 합계 10) 외 3개는 서버 목록(deepOutline)과 messages 담긴 것 항목의 값 대조(다섯 종류 밖, 판정 요약 J3 이 시험이 지킨다고 적은 약속)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 8개 = 케이스 13개(it.each 5칸은 한 시나리오의 상품별 값이라 시나리오로는 3개 줄어든다), 모두 V1·V3·J3 대응<br>모킹: server-only 대역 ← V3(J3 값 대조에 서버 모듈을 불러오기 위한 것, 협력자 1개)<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V4 충족 · static 상당 unit apps/web/components/fortune-calendar/__tests__/no-i18n-import.test.ts (`.test.` 아닌 소스 전부에서 `useTranslations`·`next-intl`·`i18n` 일치 0줄, 읽은 파일 수 0 초과도 단언. 매핑 표의 static 을 vitest 로 돌려 `rg` 와 같은 범위를 센 것). V5 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5fb5df9 tree=a15320c69f49e86f3abfd35efbd7e8adc113f4e6` (install·test·typecheck·lint·build 모두 gate ok) | skip: 이 batch 는 시험 파일 하나만 더하고 export 를 바꾸지 않음 | `WeekArea.tsx` 첫 줄에 `// i18n` 주석을 넣자 "시험 파일을 뺀 모든 소스 파일에 번역 제공자 낱말이 한 줄도 없다"가 `expected [ 'WeekArea.tsx:1: // i18n' ] to deeply equal []` 로 실패(GATE_VERIFY_RESULT=red tree=015a9a72). 되돌린 뒤 `git diff --stat HEAD` 가 그 파일을 안 냄(깨끗함) | 테스트: no-i18n-import.test.ts ← V4 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 0 (다섯 종류 밖: V4 가 요구한 소스 낱말 0줄 단언. 같은 시험 안에서 빈 파일 목록 통과를 막는 개수 단언 포함)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개, V4 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: b627bf9
- 페이지(TASK-6·8)는 같은 화면에 `PeriodDeepArea` 를 두 번 그린다 (지금 기간과 고른 지난 기간). 각각 `key={view.periodKey}` 를 주어야 기간이 바뀐 재렌더에서 연 본문 상태가 남지 않는다.
- 인수 시험이 07 로 `PreOpenBlock` 을 단독 렌더하므로 `deep_title`·`deep_area` 는 부르는 부모(TASK-14 `GroupDeepArea`)가 둔다.
- 화면 명세 07 의 empty 절과 ADR-0007 의 `all_left` 판정이 다르다는 `context/TASK-5.md` N절 첫 항목은 TASK-14·16 몫이다. 이 task 는 건드리지 않는다.
- PR 본문에 적을 것: V2 대조 칸 목록, 화면 명세와 UXDR 문장이 다른 자리 (현재 없음), 판정 요약 J1~J5.
