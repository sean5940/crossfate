<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-28
last-reviewed: 2026-11-28
status: draft
epic-key: result-expectation-gap-2
task-id: TASK-0a
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/tasks/TASK-0a.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 출발 브랜치 전제·확인 항목 답·유료 안내 자리 골든·시험 도움·6절 심볼

## 판정 요약

- 만드는 것: 확인 1~14 의 답, 인수 시험 base 실패 목록(`impl/baseline-red.json`), B 판 유료 안내 자리 골든 셋, 시험 도움 셋(덩어리 셈·골든 읽기·브라우저 측정), ADR-0054 6절 심볼(실제·스텁)과 그 export 시험.
- 지금 판정할 것: 아래 「task 와 다르게 간 결정」 둘.
- 남은 위험: 확인 6 의 Linux 컨테이너 판정은 CIC-0002 에 `container` 줄이 아직 없어 하지 못했다(TASK-1 몫). `messages.ts` 가 ko·en `ui.json` 을 import 해 이 모듈을 쓰는 클라이언트 컴포넌트(`ResultLoadingIndicator`) 번들에 두 파일(약 47KB, 압축 전)이 실릴 수 있다. 무인 게이트는 빌드를 돌리지 않아(task 모드) 번들 크기를 재지 못했다.

task 와 다르게 간 결정:

- `measureResultLayoutForTest` 는 `resultId` 를 받는다. 그 결과를 만들 길이 6절에 없다. 그래서 같은 파일에 `resultLayoutFixtures()` 를 더 내보낸다. 이 함수는 시험용 앱 서버를 띄우고 `seed-fixtures.ts` 의 픽스처를 넣은 뒤 아이디를 돌려준다. 호출자는 그 아이디를 `resultId` 로 넘긴다.
- 골든 뽑기는 앱 서버 대신 vitest 렌더 길로 한다. `dump-paid-slot-golden.ts` 가 vitest 를 불러 `paid-slot-golden.render.ts` 를 돌린다. 이 파일은 옛 TC-008 과 같은 모듈 대체 머리를 쓴다. 이 렌더 길은 B 에도 있다(`integration_test/acceptance/result-expectation-gap/page-render.ts`). 렌더하는 결과는 픽스처 대표 결과 `R_MAIN`(지금 `r-reg-t01`)이고 골든 첫 줄 `resultId` 에 적었다. 인수 시험(TASK-0d)도 같은 렌더 길과 같은 id 로 견주면 정규화 밖의 치환이 필요 없다.
- 골든은 ko 셋에 더해 en 열기 전·연 구매 둘도 뽑았다(원문 「세 상태 × 지원 언어 판」). en 사지 않음은 판매가 닫혀 `paid_slot` 이 없어 파일이 없다. V3 가 요구한 ko 셋은 모두 있다.
- 덤프 스크립트에 `--check`(다시 렌더해 견줌)와 `--golden-dir`(다른 폴더와 견줌)을 더했다. 무인 워커에서 `cp`·`diff`·`shasum` 이 막혀 B 결과를 옮기고 견줄 길이 따로 필요했다. 내 트리의 골든은 epic root 렌더 파일에서 첫 줄 sha 만 B 로 고친 것이다. B worktree 에서 `--check --golden-dir <내 트리 골든>` 이 다섯 모두 「바이트까지 같다」 를 냈다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 0·1 (확인) 5115a05d | V5 충족: 전제 명령 종료 0. 확인 1~14 답을 아래 「확인 기록」 에 적음. 멈춤 조건 (가)~(라) 모두 해당 없음 | 쓰지 않음(qmd MCP 연결 실패, Grep·Read 로 조사) | 해당 없음(코드 변경 없음) | 인수 시험 전체 1회: 2009건 가운데 실패 24, 파일 로드 오류 0 |
| 2 (시험 도움) 0d2c1cd8·9028f22d·7992e007 | V2 일부 충족: 덩어리 셈 손 조각 넷·정규화 둘·`paid_slot` 없음 throw 가 통과. V4 확인 스크립트 종료 0(375·1280 모두 세 Key 상자 있음) | 쓰지 않음 | 모듈이 없을 때 두 시험 파일이 red(가져오기 실패)인 것을 먼저 봄 | 테스트: `apps/web/test-support/__tests__/folded-out-chunks.test.ts`(4), `apps/web/test-support/__tests__/paid-slot-golden.test.ts`(7)<br>테스트 이름: 「구획 목록이 아닌 직계 자식 여섯을 모두 센다」 외<br>케이스 판단: task V2 의 손 조각 넷·정규화 둘·throw 하나에 골든 첫 줄 읽기 둘을 더함<br>브라우저 도움은 단위 시험 없음(task 범위: CIC-0001 에 브라우저가 없다). `node apps/web/scripts/qa/result-layout-probe.ts` 로 봄<br>주석 문체: 한국어 평서문 |
| 3 (골든) 03a74372·7be4a48b·03c1aa28 | V3 충족: B(904d30c6) worktree 에서 뽑음, 다시 뽑아 `--check` 다섯 모두 「바이트까지 같다」, 내 트리 골든도 B 렌더와 바이트까지 같다, B 가 아닌 HEAD 에서 `--source-commit <B>` 는 종료 1. V4 골든 견줌: epic root 와 같은 운영 코드의 렌더가 다섯 모두 「정규화 뒤 같다」 | 쓰지 않음 | 해당 없음(골든은 B 판 렌더라 스스로가 기준) | 러너 `apps/web/scripts/paid-slot-golden.render.ts` 는 게이트 밖 vitest 파일(이름이 `*.test.ts` 아님) |
| 4 (6절 심볼) 4f8dbfc8·b672aa78 | V2 충족: `corepack pnpm test apps/web/test-support/__tests__ apps/web/components/result-layout` 54파일 586건 통과, 건너뜀 0. V4: `RESULT_BODY_CHILD_ORDER`·`resultBodyLayout` 값 줄 diff 없음. V1: 게이트 래퍼 green(task 모드: 설치·관련 시험·타입·린트), 인수 시험·`.github` diff 없음 | 쓰지 않음 | `ux-key-2` 모듈이 없을 때 `adr-0054-exports.test.ts` 가 red(가져오기 실패)인 것을 먼저 봄 | 테스트: `apps/web/test-support/__tests__/adr-0054-exports.test.ts`(14)<br>테스트 이름: 「%s 에 표의 이름마다 export 줄이 있다」, 「서비스 이름은 ko·en 판이 이미 쓰는 사이트 이름 문구(ui.json meta.brand)를 읽는다」 외<br>케이스 판단: 6절 심볼 export 줄과 실제 심볼의 값만 봄. 스텁의 동작은 TASK-2 가 바꾸므로 단언하지 않음<br>주석 문체: 한국어 평서문 |

| 리뷰 반영 | 독립 리뷰 차단 0. 반영: 서버 자식 프로세스를 SIGINT·SIGTERM 에도 끔, 신호로 죽은 서버를 바로 실패로 봄, 픽스처 출력 JSON 해석 실패를 reject 로 보냄, 덤프 성공 판정에 파일 결과 통과와 ko 골든 셋 존재를 더함, 쓰기 전에 옛 골든 html 을 지움, `messages.ts` 머리 주석을 실제 import 에 맞춤. 반영 뒤 게이트 래퍼 green, `--check` 다섯 모두 「정규화 뒤 같다」, 확인 스크립트 종료 0. 쓰기 모드(`--source-commit`)는 B worktree 를 지운 뒤라 고친 판으로 다시 돌리지 않았다(가드 뒤 지우기 한 줄만 더함) | 쓰지 않음 | 해당 없음 | 남긴 지적: 태그 사이 공백 접기가 한 줄 안 공백 하나까지 지운다(6절 원문 「공백 접기」 대로 둠). 두 단 클래스 상수를 `ResultBody` 가 아직 쓰지 않는다(TASK-2 몫). 같은 폴더에서 `next dev` 를 둘 띄우면 막히는지 확인하지 못했다 |

## N. Notes

### 확인 기록

출발 브랜치 epic root 는 `d198c49d717552b2d5d37cf4166bb09497cf0cff`(PR #904 머지)다. 아래 답은 모두 이 커밋에서 아무것도 고치기 전에 본 것이다.

- 전제(batch 0): `git merge-base --is-ancestor origin/epic/result-expectation-gap HEAD` 종료 0. 옛 epic 브랜치가 들어 있다.
- 확인 1 (기존 Key): 16개 모두 운영 코드에 있다. `result_body`·`fortune_summary`·`paid_slot`·`type_block`·`type_image`·`type_name` 은 `apps/web/components/result-layout/ResultBody.tsx`(`resultUxKey`, `ux-key.ts:35`). `section_list`·`section_toggle`·`section_body` 는 `FoldedSectionList.tsx`. `reaction_list` 는 `components/reactions/ReactionList.tsx:42`. `timing_block` 은 `TimingBlock.tsx:18`. `loading_indicator` 는 `ResultLoadingIndicator.tsx:32`. `guide_card`·`guide_button` 은 `components/premium/PurchaseGuideCard.tsx:31,46`. `report_area` 는 `components/open-step/ReportArea.tsx:56`. `result_title` 은 `ResultHeader.tsx:13`.
- 확인 2 (영어 판 서비스 이름): 있다. `apps/web/i18n/en/ui.json` 의 `meta.brand` 가 `"Crossfate"` 이고 ko 판 같은 키가 `"교차운세"` 다. 결과 페이지 메타 제목(`ui.result.metaTitle`)도 같은 이름을 쓴다(`My reading - Crossfate`). 사이트 공용 머리줄은 없다. `app/[locale]/layout.tsx` 는 `SiteFooter` 만 그리고 바닥줄에 서비스 이름이 없다. 결과 페이지 본문 DOM 에 서비스 이름을 보이는 요소도 없다(머리 칸은 `ResultHeader` 의 `h1` 하나). 그래서 서비스 이름 줄이 생겨도 두 개가 되지 않는다. `loading.tsx` 는 `ResultLoadingIndicator` 하나만 그리고 유형 이름·그림이 없다. 멈춤 조건 (나) 해당 없음.
- 확인 3 (B 와 옛 골든): B = `git merge-base HEAD origin/main` = `904d30c64b2f179be1d94c77d0150bf62fd3c037`(main 머리, PR #895 머지). 옛 골든 `test/acceptance/result-expectation-gap/__golden__/` 셋의 머리 주석은 `f1855dba…`(사지 않음)와 `46a3e55f…`(열기 전·연 구매)다. B 와 다르므로 새 골든을 B 에서 뽑는다(옛 파일은 QA 경로라 건드리지 않는다). 옛 구현 문서 `TASK-22.md` 는 셋 다 `7eb59099` 라고 적었지만 실제 머리 주석과 맞지 않는다.
- 확인 4 (결과 본문 안 덩어리 최댓값): 5. 근거는 base 인수 시험 실행에서 통과한 TC-result-expectation-gap-035(`integration_test/acceptance/result-expectation-gap/page-chunks.test.ts`)다. 이 시험은 ko·en × 구매 상태 셋 × 문맥 둘의 열두 경우와 변형 넷에서 결과 본문 직계 자식 가운데 덩어리 Key 가 4(en 사지 않음은 3), 덩어리·구획 목록 밖 직계 자식이 0, 펼친 `section_body` 가 1(또는 0)임을 `toBe` 로 단언한다. 결과 본문 안만 센 값은 이 셋의 합이라 최댓값이 5다. 멈춤 조건 (다) 해당 없음.
- 확인 5 (지금 꼴과 자리):
  - `RESULT_BODY_CHILD_ORDER`: `apps/web/server/result-view/assemble.ts:55-67`. 값 `type_block, fortune_summary, paid_slot, section_list, reaction_list`(타입의 다섯째 칸은 `'reaction_list' | 'timing_block'`). 원문 자리 `assemble-result-body.ts` 는 없다.
  - `resultBodyLayout`: `apps/web/components/result-layout/layout.ts:52-54`. `offer`·`pre_open` → `split`, `opened`·`null` → `single`. `PaidSlotState`·`ResultBodyLayout` 도 같은 파일(24·26행).
  - `ResultPageFrame`: `apps/web/components/result-layout/ResultPageFrame.tsx`. props 는 `layout`·`header`·`children`·`pageEnd` 넷이고 `uxKey` 는 없다. `loading.tsx` 는 `layout="single" header={null} pageEnd={null}` 로 쓴다.
  - `ResultServiceNameLine`·`ResultLoadingFrameHeader`·`getResultServiceName`: 없다. `CALM_SERVICE_NAME_LINE` 은 `components/omikuji/calm.ts:59` 에 있다.
  - 옛 TASK-25 의 칸 지정: `ResultBody.tsx:134` 가 결과 본문에 `result-split-body`, `:183` 이 두 단일 때 `paid_slot` 에 `result-split-slot` 을 글자로 단다(상수 아님). CSS `apps/web/app/globals.css:139-170` 이 1024px 이상에서 `.result-split-body` 를 두 칸 격자(`grid-template-rows: repeat(4, auto) 1fr`)로, `.result-split-slot` 을 `grid-column: 2; grid-row: 1 / span 5` 로 둔다. `fortune_summary` 는 1행, `type_block` 은 2행으로 Key 선택자가 지정한다.
- 확인 6 (브라우저와 픽스처 길): CIC-0002 에 `container` 줄이 없어(확인 14) 컨테이너 판정은 하지 않았다. 워커 머신(macOS, Node 22.23.4)에서는 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 이 종료 0 이다. 픽스처 길(`seed-fixtures.ts` 로 넣고 `next dev` 로 연다)은 시험 도움 안에서 돈다. `node apps/web/scripts/qa/result-layout-probe.ts` 가 서버와 Chromium 을 띄워 P1 결과(만든 사람 문맥)를 폭 375·1280 에서 열었고 `fortune_summary`·`paid_slot`·`type_name` 상자가 모두 null 이 아니었다(종료 0, 배치 `split`, 가로 넘침 없음). 멈춤 조건 (라) 해당 없음.
- 확인 7 (순서·마크업 단언 시험): 아래 「확인 7 목록」.
- 확인 8 (하네스 로컬 CI 의 브라우저 단계): 지금 CIC-0002 에는 브라우저 받기 단계가 없다(`.github/workflows/ci.yml:61-96`). 그대로 도는지 볼 단계가 아직 없고 TASK-1 이 더한다.
- 확인 9 (시험 도움 인자 꼴과 자리): 자리는 main 판과 같다.
  - `checkoutPageElement(input: { product: PremiumProduct; subjectId: string; locale: AppLocale; now?: Date; phase?: "idle" | "pending" | "failed" }): Promise<JSX.Element>` — `apps/web/test-support/epic-20261104/checkout.ts:30-36`. 같은 이름의 QA 판이 `integration_test/acceptance/global-launch/support/guide-entry.ts:67` 에도 있다.
  - `streamRouteForTest(input: { route: StreamRoute; locale: AppLocale; subjectId: string; storeDelayMs: number }): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }>` — `apps/web/test-support/epic-20261104/screens.ts:230-235`.
  - `seedPurchaseForTest(product: PremiumProduct, subjectId: string, opts: { confirmed: boolean; openedAt: Date | null; consentCheckedAt?: Date }): Promise<void>` — `apps/web/test-support/epic-20261104/fixtures.ts:88-92`.
- 확인 10 (open-to-unlock 01 리포트 자리 Key): `apps/web/components/open-step/ux-key.ts:12-35` 의 `uxKey(screen, element)` 가 `ux.open_to_unlock.<screen>.<element>` 를 만든다(luck-deep 은 `01`). 목차는 `toc_heading`·`toc`·`toc_item`, 열기 전 안내는 `pre_open_notice`·`anyone_opens_notice`, 열어보기 버튼은 `open_button` 이다(`OpenStepReport.tsx:136-161`). 그 밖에 `report_area`·`report_title`·`open_progress`·`open_error`·`section_title`·`section_body` 가 있다.
- 확인 11 (시험용 앱 서버와 결과 넣는 길): `first-view-check.ts` 는 서버를 띄우지 않고 주소만 받는다. 결과는 `apps/web/scripts/qa/seed-fixtures.ts` 가 `fileStore()` 로 `apps/web/.data` 에 넣는다(`node apps/web/scripts/qa/seed-fixtures.ts`). 개발 서버는 `next.config.ts` 에 Cloudflare 개발 연결이 없어 `lib/db/index.ts` 가 파일 저장소로 물러서고 같은 `.data` 를 읽는다. 소유 쿠키는 `OWNER_SECRET` 이 없을 때 두 쪽 모두 `crossfate-local-dev-only` 로 서명한다. `measureResultLayoutForTest` 는 이 길을 그대로 쓴다: 빈 포트에 `next dev` 를 `apps/web` 에서 띄우고(`ENABLED_LOCALES=ko,en`, `GLOBAL_LAUNCH=on`) 픽스처 스크립트를 자식 프로세스로 돌린다.
- 확인 12 (인수 시험 base 실패 목록): `corepack pnpm exec vitest run test/acceptance integration_test/acceptance --reporter=json` 을 epic root 에서 한 번 돌렸다. 2009건 가운데 통과 1985, 실패 24, 건너뜀 0, 파일 로드 오류 0이다. 실패 이름은 `impl/baseline-red.json` 의 `failures`(`<저장소 기준 경로> › <전체 이름>`, `acceptance-baseline.ts` 와 같은 꼴)에 있다. 이 에픽 결과 화면 쪽(`result-expectation-gap/`)의 실패는 없다.
- 확인 13 (playwright 설치 명령): 루트 `package.json` 에만 `playwright ^1.63.0` 이 있다. ADR 7절 꼴 `corepack pnpm --filter @crossfate/web exec playwright install --with-deps chromium` 이 워커 머신에서 종료 0 이다(pnpm 이 워크스페이스 루트의 `.bin` 을 찾는다). 루트 꼴 `corepack pnpm exec playwright --version` 도 1.63.0 을 낸다. TASK-1 은 ADR 꼴을 그대로 쓸 수 있다. Linux 의 `--with-deps` 는 여기서 보지 못했다.
- 확인 14 (CIC-0002 의 `container`·`fetch-depth`): 둘 다 없다. checkout 은 `actions/checkout@v5` 에 `persist-credentials: false` 만 준다(`ci.yml:70-73`).

### 확인 7 목록

| 시험 파일 | 시험 이름(요지) | 단언 종류 | 「유형 먼저」·「열람 결과는 한 단」 문장 |
|---|---|---|---|
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx:97` | 창작자는 유형·요약·안내 자리·구획 목록·반응 묶음 순서로 다섯 덩어리 | 순서 | 이름에 유형 먼저 순서를 적음 |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx:107,119` | 반응 묶음이 없는 모델·구획 목록 다음 덩어리 | 순서 | 없음 |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx:134,143,153` | 한 단이면 두 단 클래스 없음 / 두 단이면 격자 클래스와 `result-split-slot` 은 paid_slot 하나 / 두 배치의 직계 자식 차례가 같다 | 두 단 판정·순서 | 없음 |
| `apps/web/components/result-layout/__tests__/layout.test.ts:16-92` | `paidSlotStateOf`·`resultBodyLayout` 판정표 | 두 단 판정(opened → single 포함) | 표 값으로 열람 결과 한 단을 박음 |
| `apps/web/components/result-layout/__tests__/layout-css.test.ts:87-107` | CSS 규칙의 미디어 질의와 줄 Key | 두 단 판정 | 없음 |
| `apps/web/components/result-layout/__tests__/wide-layout-check.test.ts:35-210` | 두 단 칸 측정 판정 | 두 단 판정 | 없음 |
| `apps/web/components/result-layout/__tests__/ResultPageFrame.test.tsx:49-90` | 틀 요소 넷, header·body·page_end 차례 | 통째 마크업(틀) | 없음 |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts:59-75` | 진입점 HTML 이 직접 그린 것과 같다 | 통째 마크업 | 없음 |
| `apps/web/test-support/__tests__/adr-0029-exports.test.ts:236-245` | 결과 본문 직계 자식 순서가 원문과 같다 | 순서(`RESULT_BODY_CHILD_ORDER` 값) | 값으로 유형 먼저를 박음 |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts:108` | TC-001 결과 본문 첫 덩어리가 운세 요약 | 순서 | 이름은 운세 먼저, 본문(135-137 「CR 대기」 주석)은 `type_block` 첫째를 단언 |
| `integration_test/acceptance/result-expectation-gap/page-order.test.ts:199` | TC-003 처음 렌더에서 성격 설명 한 구획만 펼침 | 접힘 상태 | 없음 |
| `integration_test/acceptance/result-expectation-gap/wide-layout.test.ts:148` | TC-036 배치 판정은 구매 상태 하나에서 정해지고 직계 자식 수·순서는 단 수와 상관없다 | 두 단 판정·순서 | 없음 |
| `integration_test/acceptance/result-expectation-gap/page-paid-slot.test.ts:142,228` | TC-006·007 유료 안내·리포트 자리가 운세 요약 바로 뒤 | 순서(위치) | 없음 |
| `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts:197` | TC-035 접힘 밖 덩어리 5개 이하 | 덩어리 수 | 없음 |
| `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts:102` | TC-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다 | 통째 마크업(골든) | 없음 |

앞 에픽 AC 가 「유형 먼저」 를 글로 정한 곳: `page-order.test.ts:135-136` 주석이 AC-epic-20261104-001 과 ADR-0029 2.1(`RESULT_BODY_CHILD_ORDER`)을 근거로 든다.
