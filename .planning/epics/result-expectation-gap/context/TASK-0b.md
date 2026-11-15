<!-- template: context/v1.0 -->
---
doc-type: context
created: 2026-11-01
last-reviewed: 2026-11-13
status: active
epic-key: result-expectation-gap
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
related:
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# result-expectation-gap 테스트 계획 사본 (S4b 워커용, QA 트랙)

S4b 워커는 Product 저장소를 읽지 못한다. S4a 계획 세션이 승인된 테스트 계획(Product `epics/result-expectation-gap/test-plan.md`, 첫 판 git blob `ba6d672be27a99dcca158bca24cccbb45d4e080c`, 2026-11-02 S3 재진입 판 git blob `73aa8ae793159ab49337603688c57ab8814f387f`, 2026-11-02 Q-result-expectation-gap-29 뒤 재진입 판 git blob `d3779b39a75de4e2bbc007e92cdee7c624bd55ed`, 같은 날 S3 재실행 판 git blob `731c4abb8808e671ffc67b71ab38f857e70413f9`, 같은 날 Q-result-expectation-gap-30~33 답 뒤 재진입 판 git blob `61eb6c7c77bc766ed182ea7f64d09fe28218d822`, 같은 날 Q-result-expectation-gap-34·35 답 뒤 재진입 판 git blob `1f088af6fe9da1b80db55bec488087cb6d361ea9`, 같은 날 Q-result-expectation-gap-36·37 답 뒤 재진입 판 git blob `6b2cee75dfe8afcab72ddf61e7cc3ead4f570684`, 같은 날 Q-result-expectation-gap-38 답 뒤 재진입 판 git blob `2e07553bfccdd1ea5ad1f5f24a7824625c2bb523`, sha256 `e64978a91627f8234970e5fb5aa93a1429b226fb588550f5d7db3014e4baffa9`)의 본문을 2절에 옮겼다. Q-38 뒤 판에서 바뀐 것은 1절 oracle 표 integration 심볼(`submitPaidCheckoutEntryForTest` 더함), TC-result-expectation-gap-006 「진입을 누른 결과」(구매 기록 단언 셋과 결제 화면 렌더를 빼고 시험 도우미 반환의 `checkoutOpened`·`productId`·`targetId`·`error` 를 봄), 원문 N절 16 이다. Q-36·37 뒤 판에서 바뀐 것은 1절 「영어 문맥」(`process.env.ENABLED_LOCALES` 대입 0줄 조건을 이 에픽 두 폴더에만 건다), TC-result-expectation-gap-006(`ko` 진입 마크업의 결과 id 단언을 빼고, 진입을 제출한 뒤 결제 화면과 구매 기록 `target_id` 를 보는 「진입을 누른 결과」 단언과 `R_SECOND` 대조를 더함)·008(사지 않음 골든은 지금 렌더 그대로, 골든의 결과 id 확인을 뺌), 4절 영어 켜기 대입 검사 줄, 5절 결제 진입 골든 줄과 fortune-calendar 대입 줄, 원문 N절 15 다. Q-34·35 뒤 판에서 바뀐 것은 1절 「영어 문맥」(`en` 은 산 결과에만 자리가 있고 사지 않은 결과는 요소째 없다, 빈 `data-empty` 요소 없음), TC-result-expectation-gap-001(`en` 사지 않음은 `01.paid_slot` 없음)·003(「기대 구획 목록」 을 읽기에서 만든다)·006(`ko` 의 결과 id 진입, `en` 세 구매 상태에서 자리 없음)·007(`en` 산 결과도 자리가 있고 Key 목록이 `ko` 와 같으며 가격 없음)·008(사지 않음 골든은 결과 아이디가 든 결제 진입 렌더, 골든 본문에 `R_MAIN` id)·035(`en` 사지 않음 3·2, 산 결과 4·3, `data-empty` 0개), 5절 둘째·셋째 줄, 원문 N절 14 다. Q-30~33 뒤 판에서 바뀐 것은 1절 공통 규칙(「읽기 변형 `withReading`」·「영어 문맥」 두 줄을 더함, `RESULT_LAYOUT_MESSAGES` 값), TC-result-expectation-gap-001(`en` 의 빈 `01.paid_slot`, 직계 자식 다섯)·002(올해 운세 글 문장 나누기, 경계 사례, 출생 시각 없음 안내로 새로 씀)·003(빈 구획 빼기)·006·007(`en` 은 빈 자리)·008(골든을 `ko` 세 상태로, 지금 main 결제 화면 판)·035(빈 `paid_slot` 은 세지 않음, 출생 시각 없음 두 경우, 기준값), 5절 fortune-calendar·seo-geo-aeo 줄과 global-launch 줄, 원문 N절 13 이다. S3 재실행 판에서 바뀐 것은 N절 12(새 답·새 질문 없음, TC 기대값 그대로) 한 줄이다. 첫 재진입 판에서 바뀐 것은 TC-result-expectation-gap-029 의 전제·작성 시점·관측 결과, 5절 global-launch 약관 시험 보존 줄, N절 4 의 번호와 N절 10 이다. Q-29 뒤 판에서 바뀐 것은 TC-result-expectation-gap-020·022 의 전제(기준값 999, 실판매가는 기준값 초과)·`isTestPayment` 경계 값·결제 확인 행 금액과 N절 9 끝·N절 11 이다. 2절 사본도 그 글로 고쳤다. 원문과 다르면 원문이 이긴다. 심볼의 시그니처는 `context/TASK-0a.md` 2절, UX 원문은 brief.md 5절이다. 이 계획에서 `baseline: green` 을 단 TC 는 없다.

2026-11-13 S3 재진입 판(git blob `55e2a58c926d79eb9f6612e83806d6d4f1d7e156`, sha256 `3946ed1ce8eac02464e3c79c670d7c8a9f94799298c105659f43a8c48143c6a0`)에서 바뀐 1절 줄(widget 행, Key 표기, 「뒤 결정과의 관계」)과 TC-result-expectation-gap-001·003·004·005·006·007·008·009·035, 5절 epic-20261104·e2-e3-54-23 줄, 원문 N절 17 은 `context/TASK-19.md` 에 원문으로 옮겼다. 같은 TC 를 이 파일 2절과 그 파일이 다르게 적으면 그 파일이 이긴다. TC-030·031·032 링크 줄에는 `phase: post_deploy` 가 붙었다. 이 판의 작성은 TASK-19, 검증은 TASK-20(TC-004·005·006·007·008·009·035)이다. TC-001·003 은 TASK-5 V 에 남고 ADR-0016 N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」 답 전까지 red 다.

## 1. TC 와 task

| TC | oracle | 작성(`authors`) | 검증(`tested-by`) |
|---|---|---|---|
| 001·003·006·007·035 | integration | TASK-0b(첫 판), TASK-15(Q-30~33 뒤 판 글로 다시 씀), TASK-17(Q-34·35 뒤 판 글로 다시 쓰고 Q-36·37·38 뒤 판으로 006 을 맞춤. 006 의 관측 도우미는 TASK-18) | TASK-5(006 은 TASK-18 도) |
| 002·009·028 | integration | TASK-0b(첫 판), TASK-15(Q-30~33 뒤 판 글로 다시 씀) | TASK-5 |
| 033 | integration | TASK-0b | TASK-5 |
| 008 | golden | TASK-0b(첫 판), TASK-15(`ko` 세 상태 골든을 지금 main 판으로 다시 뽑음), TASK-17(사지 않음 골든을 Q-36 대로 지금 렌더 그대로 다시 뽑음, 결과 아이디 확인 없음) | TASK-5 |
| 004·005·023 | widget | TASK-0b | TASK-3 |
| 010·011·014·015·016·017 | widget | TASK-0b | TASK-4 |
| 034 | widget | TASK-0b | TASK-5 |
| 012·013·018·027 | integration | TASK-0b | TASK-2 |
| 019·021 | integration | TASK-0b | TASK-6 |
| 020·022 | integration | TASK-0b(첫 판), TASK-12(Q-29 뒤 판 글로 다시 씀) | TASK-6 |
| 024·026 | golden | TASK-0b | TASK-1(TASK-8·TASK-14 가 green 유지) |
| 025 | integration | TASK-0b | TASK-8(TASK-14 가 green 유지) |
| 029 | integration | TASK-0b(첫 판), TASK-10(global-launch `GLOBAL.en` 뒤 다시 씀) | TASK-7 |
| 030·031·032 | device_manual | — | TASK-9 |

## 2. 테스트 계획 원문

# 무료 결과를 약속에 맞추고 반응과 전환을 재는 테스트 계획

S3 설계에서 QA 가 쓴다. 입력은 PRD, UXDR, UX Key 레지스트리, ADR 시그니처 절이고 구현 코드는 보지 않는다.
TC 항목은 `### <TC ID> 제목` 줄로 시작하고 제목줄 바로 다음 줄(빈 줄 없이)에 링크 줄을 둔다.
`verifies` 는 AC·NFR 만 가리킨다. REQ 를 바로 가리키지 않는다. `oracle` 은 필수이고 값은 widget·integration·golden·device_manual 가운데 하나다.
코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이다', ...)`. 테스트 태그에는 두지 않는다.
oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다.
지금 동작이 그대로인지 보는 새 TC(예: 이관 전후 같은 값)는 인수 테스트를 쓰자마자 green 이다. 그런 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다. 작성 task 검증의 red-first 가 S3 승인본의 이 칸을 보고 green 을 받아 준다. 동작을 바꾸는 TC 에는 붙이지 않는다.
ID 꼴과 링크 키의 정본은 `references/sdlc-trace-schema.toml` 이다.

### 1. 범위와 전략

이 에픽의 위험은 여섯이다. 첫째, 결과 본문 순서와 접힘이 언어 판·구매 상태·브라우저 문맥마다 어긋나 운세 요약이 첫머리가 아니거나 접힘 밖 덩어리가 5개를 넘는 일(REQ-result-expectation-gap-001·003·006, NFR-result-expectation-gap-04). 둘째, 결과를 만든 브라우저가 아닌 곳에 반응 항목·저장 값이 담기거나 그곳의 저장·지우기 요청이 저장소를 바꾸는 누출(REQ-result-expectation-gap-020·024). 셋째, 반응 저장·지우기의 표시가 저장소 상태와 어긋나는 일(낙관적 표시, 실패 뒤 저장됨, 기다리는 동안 요청 여러 개, REQ-result-expectation-gap-008·010·011·022·023). 넷째, 결과 지우기 뒤 반응이 남거나 다른 결과의 반응이 지워지는 일과 파일·D1 두 구현이 다르게 세는 일(REQ-result-expectation-gap-012). 다섯째, 운영자 집계·전환 대조의 경계(기간 시작 포함·끝 제외, 결제 확인 전·환불·테스트 결제 빼기, 결과당 한 번)와 화면 변경 전 기간의 같은 정의(REQ-result-expectation-gap-013~015). 여섯째, 한국어 다시 쓰기가 판정·고른 자리를 바꾸거나 한국어 밖 글을 바꾸거나 문체 규칙을 어기는 회귀(REQ-result-expectation-gap-017~019).

그래서 결과 페이지 배치·접힘·누출은 시험 진입점 `resultPageElement`(ADR-0016 6절)를 서버 렌더한 HTML 로 보는 integration TC 로, 접힘 조작과 반응 항목의 상태 전환은 `FoldedSectionList`·`ReactionList` 를 jsdom 에서 누르는 widget TC 로, 반응 저장·지우기의 서버 판정과 저장소 상태는 `handleReactionRequest`·route `POST` 와 저장소 세 구현을 부르는 integration TC 로, 운영 집계는 `tallyReactions`·`computeConversion` 과 `sqliteD1()` 위 저장소 읽기로, 바꾸기 전과 같아야 하는 것(유료 안내 자리 안 표시, 판정·출처 자리, 한국어 밖 문장 글)은 골든 파일로, 운영 기록으로만 판정할 수 있는 AC 는 device_manual TC 로 사람 서명을 받는다.

| oracle | 이 계획에서의 뜻 | 쓰는 심볼(ADR 6절) |
|---|---|---|
| integration | Node 환경 프로세스 안에서 순수 함수·서버 모듈·route handler·페이지 시험 진입점·운영 스크립트 함수를 부르고 반환값·저장소 상태·응답 본문·HTML 을 본다. HTML 은 `react-dom/server` 로 만든 문자열을 `jsdom` 의 `JSDOM` 으로 읽어 `[data-ux-key="..."]` 로 찾는다 | ADR-0016 `resultPageElement`·`buildResultReading`·`pickFortuneSummary`·`pickReactionItems`·`itemKeyOf`·`assembleResultBody`·`creatorCookieHeader`·`submitPaidCheckoutEntryForTest`, ADR-0017 `handleReactionRequest`·`POST`·`httpStatusOfReaction`·`create*ReactionStore`, ADR-0018 `tallyReactions`·`computeConversion`·`createD1ConversionSource`·`parsePeriod`, ADR-0019 `listKoreanResultSentences`·`findStyleViolations`, ADR-0020 `privacyPageElement` |
| widget | jsdom 에서 `FoldedSectionList`·`ReactionList`·`ResultLoadingIndicator`·`loading.tsx` 기본 export 를 렌더하고 Testing Library 로 누른 뒤 `[data-ux-key="..."]`·`aria-*`·`hidden` 을 본다. 반응 요청은 1절 「반응 다리」 로 실제 `handleReactionRequest` 에 닿는다 | 위 컴포넌트, `REACTION_MESSAGES_KO`·`RESULT_LAYOUT_MESSAGES_KO`, `reactionItemReducer` |
| golden | 바꾸기 전 커밋에서 뽑아 커밋한 파일과 지금 판을 글자 그대로 견준다. 픽셀 비교는 하지 않는다 | ADR-0019 `dumpSelection`·`selection-base.json`, 1절 「유료 안내 자리 골든」 |
| device_manual | 운영자가 배포 체크리스트(ADR-0020 6절 항목)를 보고 `sdlc sign` 으로 서명한다 | — |

공통 규칙:

- Key 표기: 이 문서는 Key 를 `<NN>.<element>` 로 줄여 적는다. 실제 값은 머리 `ux.result_expectation_gap.` 를 붙인 문자열이다(예: `01.paid_slot` = `ux.result_expectation_gap.01.paid_slot`). 테스트는 `resultUxKey(screen, element)` 로 만든 문자열과 레지스트리 Key(`uxkey:` 를 뗀 값)를 둘 다 상수로 두고 같은지 먼저 확인한 뒤 쓴다. 유료 안내 자리 안 요소는 UX-open-to-unlock-01 의 Key(`ux.open_to_unlock.01.*`, keys.md N절)를 open-to-unlock 테스트 계획이 쓰는 상수 그대로 쓴다.
- `server-only`: 테스트 파일에서 `vi.mock('server-only', () => ({}))` 로 빈 모듈로 바꾼다.
- 결과 읽기 픽스처(`READINGS`): ADR-0019 `SELECTION_FIXTURE_INPUTS` 의 입력마다 결과 id `r-reg-<입력 id>` 를 둔다. `vi.mock('…/server/result-view/result-reading-source')` 로 `getResultReadingSource().reading(id, locale)` 가 그 입력의 `buildResultReading(input, locale, SELECTION_REFERENCE_TIME)` 을, 모르는 id 에는 null 을 내게 한다. `buildResultReading` 은 대체하지 않는다(실제 고르기 결과가 AC 의 "그 결과에 고른 문장" 이다). 32개 유형을 모두 덮는 입력 목록이라 AC 의 "픽스처 여러 개" 를 이 목록 전부로 돈다.
- 읽기 변형(`withReading(id, patch)`): `READINGS` 의 한 결과 읽기에 칸 몇 개만 바꾼 읽기를 새 결과 id 로 같은 모듈 대체에 더하는 테스트 파일 안 도우미다. 사람이 문장 경계를 적어 둔 올해 운세 글(`yearFortune`), 출생 시각 없음(`birthTimeKnown: false`), 문장이 0개인 문장 구획처럼 실제 입력으로 만들기 어려운 경우에만 쓴다. 다른 칸은 실제 고르기 결과 그대로다.
- 영어 문맥: `en` 결과 페이지와 `en` 개인정보처리방침은 지금 main 의 영어 켜기 방식으로 연다(Q-result-expectation-gap-33 답대로 [log:34], ADR-0016 「기존 인수 시험 맞추기」, ADR-0020 7절 전제). 테스트 파일 안에서 ADR-0021 의 `enabledLocales()` 를 `vi.mock` 해 `['ko', 'en']` 을 내게 하고, main 에 `isGlobalLaunchEnabled`(ADR-0015) 스위치가 남아 있으면 그것도 true 로 대체하며, 파일 끝에서 되돌린다. CI job 환경 값(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`)에 기대지 않는다. 이 에픽 인수 시험 폴더(4절의 `test/acceptance/result-expectation-gap/`·`integration_test/acceptance/result-expectation-gap/`) 안에는 `process.env.ENABLED_LOCALES` 에 값을 대입하는 줄이 0줄이다. 이 조건은 이 두 폴더에만 걸고 다른 에픽 인수 시험 폴더는 세지 않는다(Q-result-expectation-gap-37 답대로 [log:38], ADR-0016 「기존 인수 시험 맞추기」, ADR-0020 7절). `isPaidSaleOpen`·`shouldOmitPaidOffer` 는 대체하지 않는다(영어 화면은 유료 판매가 닫힌 것이 지금 운영 동작이다, ADR-0021). 그래서 `en` 에서 유료 안내 자리는 산 결과(결제 확인되고 환불되지 않은 luck-deep 이 있는 결과)에만 있고 사지 않은 결과에는 요소째 없다(UXDR-0020, ADR-0016 2절 페이지 조립 2, Q-result-expectation-gap-34 답대로 [log:35]). 빈 `data-empty` 요소는 없다.
- 대표 결과 `R_MAIN`: `READINGS` 가운데 `pickReactionItems(personality.features)` 가 4개인 첫 결과다(없으면 3개인 첫 결과). `R_SECOND` 는 그다음 결과다. `k1`·`k2` 는 `R_MAIN` 반응 항목의 첫째·둘째 `itemKey` 다.
- 브라우저 문맥: `vi.mock('…/server/result-view/request-cookie')` 로 `readRequestCookieHeader()` 를 바꾼다. 창작자 문맥은 `creatorCookieHeader([그 결과 id])` 값이다. 다른 브라우저 문맥은 셋이다. (가) null, (나) `creatorCookieHeader(['r-other'])`(다른 결과의 소유 쿠키), (다) 창작자 쿠키 값의 서명 끝 글자 하나를 바꾼 값. 따로 적지 않으면 다른 브라우저 TC 는 셋을 모두 돈다. `getCreatorCheck` 는 대체하지 않는다(소유 쿠키 판정 자체가 시험 대상이라서다).
- 저장소 대체: 페이지는 deps 를 받지 않으므로 `getReactionStore` 를 `createMemoryReactionStore(seed)` 를, `getPurchaseStore`(ADR-0001)를 `createMemoryPurchaseStore` 를 내게 모듈 대체한다. `listReactions` 에 `vi.spyOn` 을 걸어 호출 수를 센다. SQL 을 보는 TC 는 기존 시험 대역 `sqliteD1()`(이 에픽 이관까지 적용) 위 `createD1ReactionStore`·`createD1ConversionSource` 를, 파일 구현은 임시 디렉터리 위 `createFileReactionStore` 를 쓴다.
- 구매 상태: 사지 않음 = luck-deep 행 없음. 열기 전 = luck-deep 결제 확인·열람 시각 null. 연 구매 = 결제 확인·열람 시각 있음. 행 꼴과 리포트 섹션 본문 금지 목록은 open-to-unlock 테스트 계획 1절의 luck-deep 픽스처와 같다.
- 반응 다리(`reactionBridge`): widget TC 가 전역 `fetch` 를 바꿔 끼우는 테스트 파일 안 도우미다. `(url, init)` 를 받아 `new Request('http://localhost' + url, { method, headers: { ...init.headers, cookie: <그 TC 의 문맥 Cookie 헤더> }, body })` 를 만들고 `handleReactionRequest(request, deps)` 를 부른 뒤 `new Response(JSON.stringify(result), { status: httpStatusOfReaction(result) })` 를 돌려준다. deps 는 `{ store: <그 TC 의 메모리 저장소>, clock: <부를 때마다 실제 시각을 내고 그 값을 기록하는 Clock>, creators: getCreatorCheck(), readings: <READINGS 를 내는 ResultReadingSource> }` 다. 본문의 `itemKey` 마다 부른 수를 센다. `hold()` 를 켜면 테스트가 `release()` 할 때까지 응답을 미룬다. `offline()` 을 켜면 처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject 하며 `navigator.onLine` 을 false 로 둔다.
- 문구: 판정의 정본은 UXDR-0015·0016·0017 의 문장과 ADR-0016·0017·0020 6절 메시지 주석이다(화면 명세 3절 표는 이 입력 사본에 없다, N절 4). widget·integration 파일은 머리에서 메시지 상수가 아래 값과 글자 그대로 같은지 먼저 확인한다.
  - `RESULT_LAYOUT_MESSAGES_KO`: fortuneSummaryTitle `올해의 운세`, birthTimeNotice `출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.`, personalityTitle `성격 설명`, loading `결과를 불러오고 있어요`. `_EN`: `Your year ahead`, `You left out your birth time, so readings that depend on the hour are not included.`, `Personality`, `Loading your result`(ADR-0016 6절 메시지 주석).
  - `REACTION_MESSAGES_KO`: heading `이 특징이 나와 맞나요?`, yes `맞다`, no `아니다`, saved `저장됨`, clearHint `같은 답을 다시 누르면 저장한 답을 지워요`, processing `처리하는 중…`, errorServer `처리하지 못했어요. 다시 눌러 주세요.`, errorOffline `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.` `REACTION_MESSAGES_EN` 의 yes·no 는 `That's me`·`Not me`.
  - `REACTION_PRIVACY_MESSAGES.ko`: heading `결과 반응 기록`, fields·purpose·retention 이 각각 `모으는 항목:`·`쓰는 목적:`·`보관 기간:` 로 시작한다.
- 시각: 모든 시각은 오프셋을 붙인 ISO 문자열로 만든다. 테스트는 `TZ` 를 정하지 않는다(ADR-0020 7절).
- 문서 순서: "A 가 B 보다 앞" 은 `A.compareDocumentPosition(B) & Node.DOCUMENT_POSITION_FOLLOWING` 이 참이라는 뜻이다. "보이지 않음" 은 그 요소나 조상에 `hidden` 속성이 있다는 뜻이다(ADR-0016 2절 접힘 구현).

### 2. 테스트 케이스

#### TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다
verifies: AC-result-expectation-gap-001, AC-result-expectation-gap-023; oracle: integration

- 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
- 동작: 경우마다 `resultPageElement(locale, R_MAIN)` 을 렌더한다.
- 관측 결과: `01.result_body` 가 하나다. 그 첫 요소 자식이 `01.fortune_summary` 이다. `ko` 는 다음 형제가 `01.paid_slot`, 그다음이 `01.type_block` 이다. `en` 사지 않음은 판매가 닫혀 `01.paid_slot` 이 페이지에 0개이고 `01.fortune_summary` 의 다음 형제가 바로 `01.type_block` 이다(UXDR-0020, ADR-0016 2절 페이지 조립 2). 창작자 문맥은 `01.type_block` 다음이 `03.reaction_list`, 마지막이 `02.section_list` 이고, 다른 브라우저 문맥은 `01.type_block` 다음이 `02.section_list` 다. `01.type_name`·`01.type_image` 와 첫 `02.section_toggle`(텍스트가 그 로캘 `personalityTitle`) 및 그 `02.section_body` 가 모두 `01.fortune_summary` 보다 뒤이고 `01.paid_slot` 이 있으면 그것보다도 뒤다. `01.fortune_summary_title` 텍스트가 그 로캘 `fortuneSummaryTitle` 이고 `01.type_name` 텍스트가 그 읽기의 `typeBlock.name` 이다. `en` 렌더도 운세 요약이 첫머리이고 유형 이름·성격 설명이 그 뒤인 같은 순서다(AC-result-expectation-gap-023 의 배치). `01.result_body` 의 직계 자식은 위 Key 요소(`01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list`·`02.section_list`)뿐이다. `en` 의 산 결과에서 자리가 운세 요약 바로 다음에 있는 것은 TC-result-expectation-gap-007 이 본다.

#### TC-result-expectation-gap-002 운세 요약 줄은 그 결과 올해 운세 글을 문장으로 나눈 앞쪽 문장을 순서대로 최대 3개 담는다
verifies: AC-result-expectation-gap-002; oracle: integration

- 전제: 로캘 `ko`, 사지 않음, 창작자 문맥. 문장 경계의 기대값은 사람이 적어 둔 목록이고 `splitFortuneSentences` 를 오라클로 다시 쓰지 않는다(ADR-0016 2절 문장 경계). 픽스처 둘을 `withReading` 으로 만든다.
  - `R_FOUR`: `R_MAIN` 에 `yearFortune` 한 항목 `상반기에는 일이 많이 몰려요. 7월쯤 1.5배 바빠져요! 쉬는 날을 먼저 정해 두세요. "올해는 거절도 일이에요."` 를 준다. 사람이 적은 문장 목록은 넷이다: `상반기에는 일이 많이 몰려요.` / `7월쯤 1.5배 바빠져요!` / `쉬는 날을 먼저 정해 두세요.` / `"올해는 거절도 일이에요."`.
  - `R_TWO`: `R_MAIN` 에 `yearFortune` 두 항목 `돈이 들어오는 길이 넓어져요.` 와 `다만 큰 지출은 가을 뒤로 미루세요` 를 준다(둘째는 끝 부호가 없다). 사람이 적은 문장 목록은 둘이다: `돈이 들어오는 길이 넓어져요.` / `다만 큰 지출은 가을 뒤로 미루세요`.
- 동작: 두 픽스처의 결과 페이지를 렌더해 `01.fortune_summary_line` 텍스트 목록을 얻고 사람이 적은 목록과 견준다. `READINGS` 전부도 렌더한다. 따로 `splitFortuneSentences` 를 사람이 적은 경계 사례로 부른다: (가) `첫째 문장이에요.\n둘째 줄은 부호가 없어요` (나) `그럴까요? 그렇죠!` (다) `숫자 3.5는 끊지 않아요. 끝.` (라) `말끝을 흐려요… 그래도 한 문장이에요.` (마) `  ` (마는 공백만이다).
- 관측 결과: `R_FOUR` 의 요약 줄이 3개이고 사람이 적은 목록의 첫 3문장과 순서까지 같다. `R_TWO` 의 요약 줄이 2개이고 두 문장과 순서까지 같으며 빈 `li` 나 채움 글이 없다. 두 픽스처 모두 사람이 적은 목록에 없는 요약 줄이 0개다. `READINGS` 결과마다 요약 줄이 1개 이상 3개 이하이고, 줄마다 그 읽기 `yearFortune` 글을 문서 순서로 이은 글 안에 그대로 있으며 그 안의 위치가 줄 순서대로 늘고, 첫 줄이 첫 `yearFortune` 글의 앞(앞 공백을 걷은 첫 글자부터)에서 시작한다. 경계 사례는 (가) 두 문장, (나) `그럴까요?`·`그렇죠!`, (다) `숫자 3.5는 끊지 않아요.`·`끝.`, (라) 한 문장, (마) 빈 목록이다. `pickFortuneSummary` 에 `R_FOUR`·`R_TWO` 의 `yearFortune` 을 넘기면 `lines` 가 위 요약 줄과 같고 `sentenceCount` 가 각각 4·2 다. `FORTUNE_SUMMARY_LINES` 가 3이다.
- 출생 시각 없음 안내(Q-result-expectation-gap-32 답대로 [log:33]): `R_TWO` 에 `birthTimeKnown: false` 를 더한 변형을 렌더하면 `01.birth_time_notice` 가 하나이고 `01.fortune_summary` 안, 요약 목록(`ul`) 뒤에 있으며 `li` 가 아니고 `01.fortune_summary_line` Key 가 없고 텍스트가 `RESULT_LAYOUT_MESSAGES_KO.birthTimeNotice` 다. 요약 줄은 여전히 2개다(안내 줄은 요약 줄로 세지 않는다). `birthTimeKnown` 이 참인 `R_TWO` 렌더에는 `01.birth_time_notice` 가 없다.

#### TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다
verifies: AC-result-expectation-gap-003, AC-result-expectation-gap-023; oracle: integration

- 전제: `R_MAIN`, 사지 않음. 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가).
- 동작: 결과 페이지를 렌더한다. 같은 입력으로 `assembleResultBody` 를 불러 `sections` 를 얻는다.
- 관측 결과: `02.section_toggle` 수와 차례별 텍스트가 `sections` 의 제목 목록과 같고 첫째가 그 로캘 `personalityTitle` 이다. 모든 `02.section_toggle` 이 `button` 이고 `aria-expanded="false"` 이며 `aria-controls` 가 가리키는 id 의 요소가 `02.section_body` 다. 모든 `02.section_body` 에 `hidden` 이 있고 모든 `02.section_sentence` 가 숨은 `02.section_body` 안에 있다. 읽기의 문장 구획마다 그 문장 글이 그 구획 `section_body` 안에 모두 있다(본문은 처음 HTML 에 담긴다). 성격 설명 본문은 창작자 문맥이면 특징 문장 앞 n 개(반응 항목 수)를 뺀 나머지와 `others` 이고, 다른 브라우저 문맥이면 특징 문장 전부와 `others` 이며 둘 다 원래 순서다. `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 와 그 조상에는 `hidden` 이 없다. `en` 렌더도 같다(AC-result-expectation-gap-023 의 접힘).
- 빈 구획(Q-result-expectation-gap-31 답대로 [log:32]): `withReading` 으로 `R_MAIN` 의 문장 구획 하나(`R_EMPTY_SECTION`, 그 id 와 제목을 적어 둔다)의 `sentences` 를 빈 목록으로 바꾼 변형을 렌더하고 `assembleResultBody` 도 부른다. 그 구획 id 가 `sections` 에 없고 그 제목의 `02.section_toggle` 이 0개이며 빈 `02.section_body` 가 0개다. 나머지 구획 수와 차례는 원래 읽기에서 그 구획 하나만 뺀 것과 같다. `kind: 'custom'` 구획은 빠지지 않는다. `READINGS` 전부의 렌더에서도 `02.section_sentence` 가 0개인 문장 구획 본문이 없다.
- 기대 구획 목록(Q-result-expectation-gap-35 답대로 [log:36], ADR-0016 2절 「기존 인수 시험 맞추기」): 위 단언의 기대 제목 목록은 그 픽스처 결과 읽기에서 문장이 1개 이상인 문장 구획과 `custom` 구획으로 만든다. 모든 결과에 같은 고정 목록을 적지 않는다. 그래서 성별을 넣지 않은 입력처럼 대운 구획이 만들어지지 않는 결과에 그 구획을 요구하지 않는다. `READINGS` 에 성별 없는 입력이 있으면 그 결과의 `02.section_toggle` 텍스트에 대운 구획 제목이 0건이고 렌더가 오류 없이 끝나는지 본다. 없으면 `withReading` 으로 `R_MAIN` 의 대운 구획 `sentences` 를 빈 목록으로 바꾼 변형이 이 경우를 대신한다(위 빈 구획 단언과 같은 규칙이다).

#### TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 접힌 채이고 다시 누르면 접힌다
verifies: AC-result-expectation-gap-004; oracle: widget

- 전제: `FoldedSectionList` 에 구획 A·B·C 를 넘긴다. 본문은 각각 `본문-A`·`본문-B`·`본문-C` 글이다.
- 동작: A 의 `02.section_toggle` 을 누른다. B 의 제목을 누른다. A 의 제목을 한 번 더 누른다.
- 관측 결과: 처음에는 세 본문 모두 보이지 않는다. 첫 누름 뒤 A 본문이 보이고 A 제목이 `aria-expanded="true"`, B·C 본문은 보이지 않고 `aria-expanded="false"` 다. 둘째 누름 뒤 A·B 본문이 보이고 C 는 숨어 있다. 셋째 누름 뒤 A 본문이 보이지 않고 `aria-expanded="false"`, B 본문은 그대로 보인다.

#### TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다
verifies: AC-result-expectation-gap-005; oracle: widget

- 전제: TC-result-expectation-gap-004 의 세 구획. 렌더 뒤 `navigator.onLine` 을 false 로 두고 전역 `fetch`, `XMLHttpRequest.prototype.open`, `navigator.sendBeacon` 을 부르면 reject·throw 하면서 수를 세는 대역으로 바꾼다. `next/navigation` 의 `useRouter` 를 모듈 대체해 `push`·`replace`·`refresh`·`prefetch` 호출을 센다.
- 동작: B 의 제목을 누른다.
- 관측 결과: B 본문이 보이고 `aria-expanded="true"` 다. 누른 동안 `fetch`·`XMLHttpRequest`·`sendBeacon` 호출 수 합이 0이고 라우터 호출 수가 0이다.

#### TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다
verifies: AC-result-expectation-gap-006; oracle: integration

- 전제: `R_MAIN`, 사지 않음. 로캘 `ko`(판매가 열린 판), 창작자 문맥과 다른 브라우저 문맥 (가). TC-result-expectation-gap-008 의 골든 파일. 판매가 닫힌 `en` 의 사지 않은 갈래는 아래 「`en`」 이 따로 본다.
- 동작: 결과 페이지를 렌더한다.
- 관측 결과(`ko`): 두 문맥 모두 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `02.section_list`·`02.section_body` 와 `hidden` 이 없다. `01.paid_slot` 안에 `01.paid_checkout_entry` 가 정확히 하나 있고 숨어 있지 않으며 유료 상품 안내 글이 골든의 사지 않음 조각과 같다. 진입이 링크면 `href` 가, 폼이면 `action` 과 입력 칸(이름·값)이 골든의 같은 진입 요소 값과 같다. 진입 마크업에 결과 id 가 있다는 단언은 두지 않는다(Q-result-expectation-gap-36 답대로 [log:37], ADR-0016 2절 「기존 인수 시험 맞추기」 결제 진입. 사지 않은 결과의 결제 진입은 결과 id 를 마크업에 담지 않는 지금 폼 그대로다).
- 진입을 누른 결과(AC-result-expectation-gap-006 의 「그 결과의 결제 화면이 열린다」, ADR-0016 2절 결제 진입의 읽기, Q-result-expectation-gap-38 답대로 [log:39]): 마크업 글자가 아니라 진입을 제출했을 때 결제창을 여는 요청 값으로 본다. 사지 않음 구매 저장소(메모리 대체) 위에서 시험 도우미 `submitPaidCheckoutEntryForTest({ locale: 'ko', resultId: R_MAIN })`(ADR-0016 6절)를 부른다. 도우미는 렌더한 `01.paid_checkout_entry` 진입이 제출하는 값(TASK-0a 가 ADR-0016 N절에 적는 길)을 그대로 모아 운영 `unlockReport` 를 한 번 부르고 결제 대행사는 대역이다. 관측: 반환이 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` `R_MAIN`, `error` null 이다. 대조로 `resultId: R_SECOND` 로 부르면 `targetId` 가 `R_SECOND` 다(결과마다 다른 값이 실린다). 구매 기록 수·상품·대상을 보는 단언은 두지 않고 결제 확인(`confirmPayment`)까지 흉내 내지 않는다(지금 결제는 결제창 단계에서 구매 기록을 만들지 않는다, Q-result-expectation-gap-38). 결제 화면 표시(ADR-0023 `CheckoutOpenStepBlock`)도 이 TC 에서 렌더하지 않는다. 반환의 `targetId` 가 그 결과 id 가 아니거나 null 이면 이 단언을 `skip`·`todo` 로 green 만들지 않고 ADR-0016 N절 상류 확인 요청(AC-result-expectation-gap-006 관측)으로 올린다.
- `en`(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]): 같은 두 문맥으로 `R_MAIN` 을 세 구매 상태로 렌더한다. (가) 사지 않음, (나) luck-deep 결제 확인 전 행만 있음, (다) 결제 확인 뒤 환불 시각이 있는 luck-deep 행만 있음. 세 경우 모두 `01.paid_slot`·`01.paid_checkout_entry`·`ux.open_to_unlock.01.*` Key 요소가 페이지에 0개이고 `data-empty` 속성을 가진 요소가 0개이며 `01.fortune_summary` 의 다음 요소 형제가 `01.type_block` 이다(결제 확인 전·환불된 구매는 산 결과로 보지 않는다). 빈자리 안내 글(살 수 없다는 글 같은)을 두지 않는다는 것은 `01.fortune_summary` 와 `01.type_block` 사이에 다른 요소가 없다는 것으로 본다.

#### TC-result-expectation-gap-007 산 결과의 유료 리포트 자리가 운세 요약 바로 뒤에 있고 열기 전에는 본문이 응답에 없다
verifies: AC-result-expectation-gap-007; oracle: integration

- 전제: `R_MAIN` 은 열기 전, `R_SECOND` 는 연 구매다. 경우마다 메모리 구매 저장소를 새로 seed 한다. 리포트 섹션 본문 금지 목록(1절 구매 상태).
- 동작: 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가)로 두 결과의 결과 페이지를 렌더한다.
- 관측 결과: 로캘 둘 × 문맥 둘의 네 경우 모두 두 결과의 `01.fortune_summary` 의 다음 요소 형제가 `01.paid_slot` 이고 `01.paid_slot` 의 조상에 `hidden` 이 없다. 판매가 닫힌 `en` 에서도 산 결과는 자리가 있다(UXDR-0020, Q-result-expectation-gap-34 답대로 [log:35]). 로캘마다 `R_MAIN` 은 `01.paid_slot` 안에 UX-open-to-unlock-01 의 목차·열기 전 안내 문구·열어보기 버튼 Key 요소가 있고, HTML 원문과 텍스트 어디에도 금지 목록 문자열이 0건이다. `R_SECOND` 는 열어보기 버튼 Key 요소가 없고 섹션 본문 Key 요소가 있으며 그 텍스트에 금지 목록 문자열이 보인다(금지 목록이 비어 거짓 통과하는 일을 막는 대조). 두 결과 모두 `ux.open_to_unlock.01.*` Key 요소가 `01.paid_slot` 밖에 0개이고 `01.paid_checkout_entry` 가 페이지에 0개다. `en` 렌더의 `01.paid_slot` 안 `data-ux-key` 값 목록(문서 순서)은 같은 구매 상태 `ko` 렌더의 목록과 같다(판매 켜짐 여부·언어 판으로 자리 안 요소가 달라지지 않는다, UXDR-0020 부연). `R_MAIN`(열기 전) `en` 렌더의 `01.paid_slot` 텍스트에 `LUCK_DEEP_AMOUNT` 의 숫자(쉼표를 넣은 꼴과 넣지 않은 꼴)가 0건이다(가격 줄 없음). `en` 자리 안 영어 문구는 기존 open-to-unlock 영어 문구 그대로라 이 TC 는 글을 견주지 않는다.

#### TC-result-expectation-gap-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다
verifies: AC-result-expectation-gap-006, AC-result-expectation-gap-007; oracle: golden

- 전제: 작성 task(TASK-0b)가 이 에픽의 epic root 가 갈라진 main 커밋에서 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매)로, 로캘 `ko` 로 결과 페이지를 렌더해 리포트 자리 조각을 뽑아 `test/acceptance/result-expectation-gap/__golden__/paid-slot.<상태>.ko.html` 로 커밋한다. 그 커밋은 ADR-0023 의 결제 화면(`CheckoutOpenStepBlock`)을 담은 지금 main 이고, 옛 결제 화면으로 뽑은 골든이 있으면 이 판으로 바꾼다(Q-result-expectation-gap-33 답대로 [log:34], ADR-0016 「기존 인수 시험 맞추기」). 조각은 `ux.open_to_unlock.01.` Key 요소를 모두 담는 가장 작은 공통 조상의 `outerHTML` 이고, 사지 않음은 기존 결제 진입 요소를 담는 기존 리포트 자리 요소다. TASK-0b 는 고른 선택자와 뽑은 커밋 sha 를 골든 파일 머리 주석에 적는다. 결과 id 는 픽스처가 고정한 `R_MAIN` 이라 골든이 실행마다 흔들리지 않는다. 사지 않음 골든은 지금 렌더 그대로 다시 뽑는다. 결제 진입 폼에 결과 아이디를 넣으려고 구현을 바꾸지 않고 골든에 결과 아이디가 있기를 요구하지 않는다(Q-result-expectation-gap-36 답대로 [log:37]이 Q-result-expectation-gap-35 답 [log:36] 의 「결과 아이디가 든 렌더」 를 대신한다, ADR-0016 「기존 인수 시험 맞추기」). 옛 결제 화면으로 뽑은 골든은 버린다. `en` 은 골든을 두지 않는다. 사지 않은 `en` 은 자리가 없고(TC-result-expectation-gap-006), 산 `en` 의 자리 안 요소는 TC-result-expectation-gap-007 이 `ko` 와 Key 목록으로 견준다.
- 동작: 지금 판에서 같은 세 경우를 창작자 문맥으로 렌더해 `01.paid_slot` 의 자식 HTML 을 얻는다. `data-ux-key="ux.result_expectation_gap.01.paid_checkout_entry"` 속성 하나만 지운 뒤 견준다. 골든 머리 주석의 커밋 sha 가 비어 있지 않은지 본다.
- 관측 결과: 세 경우 모두 골든과 글자 그대로 같다. 결과 id 가 골든에 있는지는 보지 않는다(Q-result-expectation-gap-36 답대로, TC-result-expectation-gap-006 도 결과 id 를 마크업에서 보지 않아 두 TC 가 맞서지 않는다). 대조로 골든 하나의 글자 하나를 바꾼 사본과 견주면 다르다고 나온다(견줌이 빈 비교가 아님).

#### TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다
verifies: AC-result-expectation-gap-008; oracle: integration

- 전제: `READINGS` 전부, 사지 않음, 창작자 문맥, 반응 저장소 비어 있음. 로캘 `ko`·`en`.
- 동작: 결과마다 결과 페이지를 렌더한다. 따로 `pickReactionItems` 를 길이 2·3·4·6 의 특징 문장 목록으로 부른다.
- 관측 결과: 결과마다 `03.reaction_list` 가 하나이고 그 안 `03.reaction_item` 이 3개 이상 4개 이하다. 항목 차례대로 `03.reaction_text` 텍스트 목록이 그 읽기 `personality.features` 의 첫 문장부터 같은 개수만큼 뗀 글 목록과 같다. 항목마다 `03.reaction_yes`·`03.reaction_no` 가 하나씩 있고 둘 다 `button` 이다. 같은 결과의 `ko`·`en` 읽기에서 `pickReactionItems` 가 낸 `itemKey` 목록이 같다(ADR-0017 N절). 길이 2 는 `[]`, 3 은 3개, 4 는 4개, 6 은 앞 4개다. `REACTION_ITEMS_MIN` 이 3, `REACTION_ITEMS_MAX` 가 4 다.

#### TC-result-expectation-gap-010 맞다를 고르면 저장소에 반응 기록 1건이 남고 응답 뒤에 저장됨이 보인다
verifies: AC-result-expectation-gap-009; oracle: widget

- 전제: `ReactionList` 에 `R_MAIN` 의 반응 항목, `saved` `{}`, `REACTION_MESSAGES_KO` 를 넘긴다. 반응 다리는 빈 메모리 저장소와 창작자 문맥 Cookie 헤더를 쓴다. 두 경우를 따로 둔다: (가) `k1` 의 맞다, (나) 새 저장소에서 `k1` 의 아니다.
- 동작: 누르기 직전 시각 t0 를 적고 선택지를 누른다. 다리 응답이 끝난 뒤 시각 t1 을 적는다.
- 관측 결과: 저장소 `snapshot()` 이 1건이고 `resultId` 가 `R_MAIN`, `itemKey` 가 `k1`, `value` 가 (가) `yes`·(나) `no`, `reactedAt` 이 t0 이상 t1 이하다. 응답 뒤 그 항목의 누른 버튼이 `aria-pressed="true"`, 다른 버튼이 `false` 이고 그 항목에 `03.reaction_saved`(텍스트 `저장됨`)가 있으며 누른 버튼의 `aria-describedby` 가 `03.reaction_clear_hint` 를 가리킨다. 다른 항목에는 `03.reaction_saved` 가 없다. 응답 전(다리를 `hold()` 한 동안)에는 그 항목에 `03.reaction_saved` 가 없고 두 버튼이 `aria-pressed="false"` 다(낙관적 표시 없음).

#### TC-result-expectation-gap-011 같은 항목을 다시 고르면 기록이 1건인 채 값과 시각이 바뀐다
verifies: AC-result-expectation-gap-010; oracle: widget

- 전제: TC-result-expectation-gap-010 의 전제, 빈 저장소.
- 동작: `k1` 의 맞다를 눌러 `03.reaction_saved` 가 보이길 기다린다. 둘째 요청 직전 시각 t2 를 적고 `k1` 의 아니다를 누른 뒤 응답 끝 시각 t3 를 적는다.
- 관측 결과: 저장소의 `R_MAIN`·`k1` 기록이 1건이고 `value` 가 `no`, `reactedAt` 이 t2 이상 t3 이하다. 그 항목의 아니다가 `aria-pressed="true"`, 맞다가 `false` 이고 `03.reaction_saved` 가 있다. 다리가 받은 `k1` 요청은 둘이고 둘째 본문이 `{ op: 'save', value: 'no' }` 다(`requestFor` 가 다른 값에 save 를 고른다).

#### TC-result-expectation-gap-012 저장소 세 구현이 덮어쓰기와 지우기를 같게 한다
verifies: AC-result-expectation-gap-009, AC-result-expectation-gap-010; oracle: integration

- 전제: `createMemoryReactionStore()`, `createD1ReactionStore(sqliteD1())`, `createFileReactionStore(임시 디렉터리)` 세 구현에 같은 단언을 돈다. 시각 T1 = 2026-11-03T10:00:00+09:00, T2 = 2026-11-03T10:05:00+09:00.
- 동작: `saveReaction('r-x', 'type32:a:0', 'yes', T1)` 뒤 `saveReaction('r-x', 'type32:a:0', 'no', T2)` 를 부른다. `listReactions('r-x')`·`listReactionRows()` 를 읽는다. `clearReaction('r-x', 'type32:a:0')` 를 두 번 부른다. D1 은 `pragma table_info(result_reactions)` 와 `pragma index_list(result_reactions)` 를 읽는다.
- 관측 결과: 두 저장 뒤 `listReactionRows()` 가 1건이고 값 `no`, `reactedAt` 이 T2 다. `listReactions('r-x')` 가 `{ 'type32:a:0': 'no' }` 다. 첫 지우기가 `{ removed: true }`, 둘째가 `{ removed: false }` 이고 그 뒤 행이 0건이다. D1 칸 이름이 `RESULT_REACTION_COLUMNS` 와 같은 넷이고 기본 키가 `(result_id, item_key)` 이며 색인 `result_reactions_reacted_idx` 가 있다. `value` 에 `'maybe'` 를 SQL 로 넣으면 제약 오류다.

#### TC-result-expectation-gap-013 항목 키 하나가 판정 하나에 대응한다
verifies: AC-result-expectation-gap-011; oracle: integration

- 전제: `READINGS` 전부. 결과마다 빈 메모리 저장소와 고정 Clock 으로 만든 `ReactionDeps`(창작자 쿠키, `READINGS` 를 내는 읽기 원천).
- 동작: 결과마다 `pickReactionItems(personality.features)` 의 항목마다 `handleReactionRequest` 로 `{ op: 'save', value: 'yes' }` 를 보내 저장하고 `listReactionRows()` 의 `itemKey` 를 모은다. 같은 입력의 `dumpSelection(input, 'ko', SELECTION_REFERENCE_TIME)` 을 부른다.
- 관측 결과: 저장 응답이 모두 200 `saved` 다. 저장된 키마다 `ITEM_KEY_PATTERN` 에 맞고 128자 이하이며 `:` 로 나눈 `system`·`verdict`·`slot` 이 그 항목의 `source` 와 같고 `itemKeyOf(source)` 와 같다. 그 `source` 가 그 결과 스냅숏의 성격 설명 구획 `sources` 에 있다(실제로 고른 판정·자리다). 한 결과 안에서 키가 서로 다르다. 모든 결과를 합쳐 같은 키는 늘 같은 (`system`, `verdict`) 를 가리키고, 서로 다른 (`system`, `verdict`, `slot`) 이 같은 키를 갖는 경우가 0이다.

#### TC-result-expectation-gap-014 저장 응답을 기다리는 동안 진행 중 표시가 보이고 요청이 하나만 나간다
verifies: AC-result-expectation-gap-012; oracle: widget

- 전제: TC-result-expectation-gap-010 의 전제. 다리를 `hold()` 한다.
- 동작: `k1` 의 맞다를 누르고, 응답 전에 같은 항목의 아니다·맞다·아니다를 차례로 누른다. 그동안 `k2` 의 맞다도 누른다. 그 뒤 `release()` 한다.
- 관측 결과: 응답 전 `k1` 항목에 `03.reaction_progress`(텍스트 `처리하는 중…`, `role="status"`)가 있고 `03.reaction_item` 이 `aria-busy="true"`, 두 버튼이 `disabled` 다. 다리가 받은 `k1` 요청 수가 1이다. `k2` 요청 수도 1이다(항목마다 따로 동작). `release()` 뒤 `k1` 의 맞다가 `aria-pressed="true"` 이고 `03.reaction_progress` 가 없으며 `k1` 요청 수는 여전히 1이다. 따로 `reactionItemReducer({ saved: null, phase: 'loading' }, { type: 'press', value: 'no' })` 가 같은 상태를 낸다.

#### TC-result-expectation-gap-015 저장소 오류면 저장됨이 보이지 않고 다시 눌러 저장할 수 있다
verifies: AC-result-expectation-gap-013; oracle: widget

- 전제: TC-result-expectation-gap-010 의 전제. 다리의 메모리 저장소에 `failNext('saveReaction')` 를 건다.
- 동작: `k1` 의 맞다를 누른다. 응답 뒤 `k1` 의 맞다를 다시 누른다.
- 관측 결과: 첫 응답이 500 이고 본문이 `{ status: 'error', code: 'store_failed' }` 다. 그 뒤 저장소가 0건이고 `k1` 항목에 `03.reaction_saved` 가 없으며 `03.reaction_error`(`role="alert"`) 텍스트가 `처리하지 못했어요. 다시 눌러 주세요.` 다. 두 버튼이 `aria-pressed="false"` 이고 `disabled` 가 아니며 초점이 누른 맞다 버튼에 있다. 다시 누른 뒤 저장소에 `k1`·`yes` 1건이 생기고 `03.reaction_saved` 가 보이며 `03.reaction_error` 가 없다.

#### TC-result-expectation-gap-016 네트워크가 끊긴 채 고르면 저장됨이 보이지 않고 다시 눌러 저장할 수 있다
verifies: AC-result-expectation-gap-014; oracle: widget

- 전제: TC-result-expectation-gap-010 의 전제. 다리를 `offline()` 으로 둔다.
- 동작: `k1` 의 맞다를 누른다. 다리를 온라인으로 돌리고 `navigator.onLine` 을 true 로 둔 뒤 맞다를 다시 누른다.
- 관측 결과: 오프라인 동안 처리기 호출이 0이고 저장소가 0건이다. `k1` 항목에 `03.reaction_saved` 가 없고 `03.reaction_error` 텍스트가 `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.` 이며 두 버튼을 누를 수 있다. 온라인으로 돌린 뒤 누르기 전까지 요청이 다시 나가지 않는다(자동 재전송 없음). 다시 누른 뒤 저장소에 `k1`·`yes` 1건이 생기고 `03.reaction_saved` 가 보인다.

#### TC-result-expectation-gap-017 반응 취소에 실패하면 저장된 값이 그대로 보이고 다시 눌러 지울 수 있다
verifies: AC-result-expectation-gap-032; oracle: widget

- 전제: 다리의 메모리 저장소 seed 에 `R_MAIN`·`k1`·`yes` 1건. `ReactionList` 의 `saved` 는 `{ [k1]: 'yes' }`. 저장소에 `failNext('clearReaction')` 를 건다.
- 동작: `k1` 의 맞다를 누른다. 응답 뒤 맞다를 다시 누른다. 따로 새 seed 로 같은 전제를 만들고 다리를 `offline()` 으로 둔 채 맞다를 누른다.
- 관측 결과: 첫 요청 본문이 `{ op: 'clear' }` 이고 응답이 500 `store_failed` 다. 그 뒤 저장소에 `k1`·`yes` 1건이 그대로이고 맞다가 `aria-pressed="true"`, `03.reaction_saved` 와 `03.reaction_error`(error 문구)가 함께 있으며 두 버튼을 누를 수 있다. 다시 누른 뒤 저장소가 0건이고 두 버튼이 `aria-pressed="false"`, `03.reaction_saved` 와 `03.reaction_error` 가 없다. 오프라인 경우도 저장소 1건 그대로, 맞다 눌림 모양과 offline 문구다.

#### TC-result-expectation-gap-018 결과를 지우면 그 결과의 반응 기록만 모두 사라진다
verifies: AC-result-expectation-gap-015; oracle: integration

- 전제: 두 구현을 따로 돈다. (가) `sqliteD1()` 위 기존 D1 `Store` 와 같은 db 위 `createD1ReactionStore`. (나) 임시 디렉터리 위 기존 파일 `Store` 와 같은 디렉터리 위 `createFileReactionStore`. 결과 X·Y 를 기존 결과 저장 메서드로 만들고(N절 3) X 에 `type32:a:0` 맞다·`type32:a:1` 아니다, Y 에 `type32:b:0` 맞다를 `saveReaction` 으로 넣는다.
- 동작: 기존 결과 지우기 `deleteResult(X)`(ADR-0017 6절, 이름은 TASK-0a 가 고친 값)를 부른다.
- 관측 결과: 두 구현 모두 `listReactions(X)` 가 `{}` 이고 `listReactionRows()` 에 `resultId` X 행이 0건이며 Y 의 1건이 값·시각 그대로 남는다. D1 은 `select count(*) from result_reactions where result_id = ?` 로도 X 0·Y 1 이다. 두 구현의 `listReactionRows()` 결과가 정렬 뒤 같다.

#### TC-result-expectation-gap-019 반응 집계 쿼리가 항목 키별 수와 비율을 정의대로 낸다
verifies: AC-result-expectation-gap-016; oracle: integration

- 전제: S = `2026-11-02T00:00:00+09:00`, E = `2026-11-09T00:00:00+09:00`. `sqliteD1()` 위 `createD1ReactionStore` 에 `saveReaction` 으로 넣는다. 결과 id 는 모두 다르다. 기간 안(2026-11-03~11-08 사이 시각) `k1` 맞다 3건·`k1` 아니다 1건·`k2` 아니다 2건, `2026-11-01T23:59:59+09:00` 의 `k1` 맞다 1건, `2026-11-09T00:00:00+09:00`(= E) 의 `k2` 맞다 1건. 결과 Z 를 기존 결과 저장 메서드로 만들고 기간 안 시각에 `k3` 맞다 1건을 넣은 뒤 `deleteResult(Z)` 를 부른다. 키는 `k1` = `type32:a:0`, `k2` = `type32:a:1`, `k3` = `type32:a:2` 다.
- 동작: `tallyReactions(await store.listReactionRows(), parsePeriod(S, E))` 와 `formatReactionTally` 를 부른다. `parsePeriod(E, S)`·`parsePeriod(S, S)` 도 부른다.
- 관측 결과: `rows` 가 차례대로 `k1` 맞다 3·아니다 1·`yesRatePercent` 75, `k2` 맞다 0·아니다 2·0 두 줄뿐이고 `k3` 줄이 없다. `formatReactionTally` 의 첫 줄이 기간을 `formatKst` 로 다시 보이고 마지막 줄 JSON 의 줄 값이 `rows` 와 같다. `parsePeriod` 두 호출은 throw 한다.

#### TC-result-expectation-gap-020 전환 대조 쿼리가 결제 확인된 luck-deep 구매만 센다
verifies: AC-result-expectation-gap-017; oracle: integration

- 전제: S·E 는 TC-result-expectation-gap-019 와 같다. `sqliteD1()` 에 기존 결과 저장 메서드로 개인 결과를 만들고 기존 구매 저장소(`createD1PurchaseStore`, ADR-0001)의 메서드로 구매 행을 만든다. 실판매가 `LUCK_DEEP_AMOUNT` 는 기존 luck-deep 가격 상수다(지금 1000). 먼저 `TEST_PAYMENT_MAX_AMOUNT.KRW` 가 999 이고 `LUCK_DEEP_AMOUNT` 가 그 기준값보다 큰지 확인한다(전제는 "실판매가는 기준값 초과", Q-result-expectation-gap-29 답대로). 따로 적지 않은 결제 확인 luck-deep 행의 `amount` 는 `LUCK_DEEP_AMOUNT` 다. 기간 안 결과 c01~c10(`2026-11-03T12:00:00+09:00` 부터 한 시간 간격). c01·c02 에 결제 확인 luck-deep(`LUCK_DEEP_AMOUNT`), c03 에 결제 확인 전 luck-deep, c04 에 결제 확인 뒤 환불 시각이 있는 luck-deep, c05 에 결제 확인 luck-deep `amount` 100(테스트 결제), c06~c10 은 구매 없음. c00 은 `2026-11-01T23:59:59+09:00` 에 만들고 결제 확인 luck-deep 을 단다. c11 은 `2026-11-09T00:00:00+09:00`(= E) 에 만든다.
- 동작: `src = createD1ConversionSource(db)` 로 `computeConversion(await src.listPersonalResults(), await src.listLuckDeepPurchases(), parsePeriod(S, E))` 와 `formatConversion` 을 부른다. `isTestPayment` 를 `{ amount: 999, currency: 'KRW' }`·`{ amount: 1000, currency: 'KRW' }`·`{ amount: LUCK_DEEP_AMOUNT, currency: 'KRW' }`·`{ amount: 100, currency: 'USD' }` 로 부른다.
- 관측 결과: `results` 10, `convertedResults` 2, `ratePercent` 20, `orphanPaid` 0 이다. 마지막 줄 JSON 이 같은 값이다. `isTestPayment` 가 차례로 true·false·false·false 다(999 는 테스트 결제, 실판매가 1000 은 실구매). `listLuckDeepPurchases` 가 c03·c04·c05 행도 담는다(거르기가 함수 안에서 일어남).

#### TC-result-expectation-gap-021 한 결과에 결제 확인 구매가 둘이어도 결과 하나로 센다
verifies: AC-result-expectation-gap-018; oracle: integration

- 전제: 기간 S·E(TC-result-expectation-gap-019). `PersonalResultRow` `{ id: 'c01', createdAt: 2026-11-03T12:00:00+09:00 }` 하나와 `target_id` c01 인 결제 확인·환불 없음·`LUCK_DEEP_AMOUNT` 의 `LuckDeepPurchaseRow` 둘(id `p1`·`p2`)을 행으로 바로 만든다(N절 5).
- 동작: `computeConversion([row], [p1, p2], parsePeriod(S, E))` 를 부른다. 결과 행 없이 같은 구매 둘로 한 번 더 부른다.
- 관측 결과: 첫 호출이 `results` 1, `convertedResults` 1, `ratePercent` 100 이다. 둘째 호출은 `results` 0, `ratePercent` null, `orphanPaid` 2 다.

#### TC-result-expectation-gap-022 화면 변경 배포 전 기간도 이 에픽 기록 없이 같은 수를 낸다
verifies: AC-result-expectation-gap-019; oracle: integration

- 전제: TC-result-expectation-gap-020 의 픽스처를 기간 S′ = `2026-10-12T00:00:00+09:00`, E′ = `2026-10-19T00:00:00+09:00` 로 같은 간격만큼 옮긴다. 금액도 그대로다(결제 확인 행은 `LUCK_DEEP_AMOUNT`, c05 는 `amount` 100). TC-result-expectation-gap-020 의 기준값 확인(`TEST_PAYMENT_MAX_AMOUNT.KRW` 999 < `LUCK_DEEP_AMOUNT`)을 이 TC 에서도 먼저 한다. db 는 이 에픽 이관 바로 앞 번호까지 적용한 `sqliteD1UpTo(<이 에픽 이관 번호 − 1>)` 다(N절 3).
- 동작: 그 db 의 `sqlite_master` 에서 `result_reactions` 를 찾는다. `pragma table_info` 로 결과 표와 `purchases` 칸 목록을 읽어 `CONVERSION_READ_COLUMNS` 와 견준다. `createD1ConversionSource(db)` 로 TC-result-expectation-gap-020 과 같은 계산을 한다. 대조로 같은 픽스처를 `sqliteD1()`(이관 적용) 에 넣고 반응 기록 다섯 건을 c01~c05 에 더해 다시 센다.
- 관측 결과: `result_reactions` 가 없다. `CONVERSION_READ_COLUMNS.results`·`.purchases` 의 칸이 모두 그 db 에 있다(`currency` 는 칸이 없으면 빼고 본다). 결과가 `results` 10, `convertedResults` 2, `ratePercent` 20 이다. 대조의 값도 같다.

#### TC-result-expectation-gap-023 불러오는 중 표시에 유형 이름·그림과 성격 설명이 없다
verifies: AC-result-expectation-gap-020; oracle: widget

- 전제: `next/navigation` 의 `useParams` 를 `{ locale: 'ko', id: R_MAIN }` 를 내게 모듈 대체한다. `READINGS` 전부의 `typeBlock.name`·`typeBlock.imageSrc`·`typeBlock.imageAlt` 와 `personality.features`·`others` 글을 금지 목록으로 모은다.
- 동작: `app/[locale]/result/[id]/loading.tsx` 기본 export 를 렌더한다. `useParams` 를 `en` 으로 바꿔 한 번 더 렌더한다.
- 관측 결과: `01.loading_indicator` 가 하나이고 그 안 `role="status"` 텍스트가 `결과를 불러오고 있어요`(`en` 은 `Loading your result`)다. 렌더 안에 `01.type_name`·`01.type_image`·`01.type_block`·`03.*` Key 요소와 `img` 가 0개이고 텍스트와 속성 값에 금지 목록 문자열이 0건이다. `Loading` 은 인자를 받지 않는다(`Loading.length` 가 0).

#### TC-result-expectation-gap-024 다시 쓴 판과 바꾸기 전 판이 같은 판정과 같은 자리의 문장을 고른다
verifies: AC-result-expectation-gap-021; oracle: golden

- 전제: 커밋된 `apps/web/server/results/__fixtures__/selection-base.json`(ADR-0019). 시험은 git 을 부르지 않는다(ADR-0020 7절).
- 동작: 골든의 `referenceTime` 이 `SELECTION_REFERENCE_TIME` 과 같은 순간인지, `snapshots` 의 입력 id 가 `SELECTION_FIXTURE_INPUTS` 와 같고 입력마다 로캘 `ko`·`en` 이 있는지 본다. 입력·로캘마다 `dumpSelection(input, locale, SELECTION_REFERENCE_TIME)` 을 골든과 견준다.
- 관측 결과: 모든 입력·로캘에서 `type32`, `scores`, `crossVerdicts`, 구획 id 목록과 구획마다 `sources` 목록(차례 포함)이 골든과 같다. `en` 의 구획마다 `texts` 가 골든과 같다. 다른 칸은 `ko` 의 `texts` 뿐이고 그 길이도 골든과 같다. 골든 전체의 서로 다른 `type32` 값이 32개다. 대조로 골든 사본 하나의 `sources[0].slot` 을 바꾸면 견줌이 다르다고 나온다.

#### TC-result-expectation-gap-025 다시 쓴 한국어 결과 문장 전체에 문체 규칙 위반이 0건이다
verifies: AC-result-expectation-gap-022; oracle: integration

- 전제: `STYLE_RULES_KO` 가 비지 않았고 규칙마다 `source` 가 있다.
- 동작: `listKoreanResultSentences()` 의 글마다 `findStyleViolations` 를 부르고 위반이 있는 글 수를 센다. TC-result-expectation-gap-024 의 입력마다 `dumpSelection(input, 'ko', …)` 의 모든 `texts` 가 목록에 드는지 본다. 대조로 `STYLE_RULES_KO` 의 `banned_word` 첫 규칙 문자열을 담은 글에 `findStyleViolations` 를 부른다.
- 관측 결과: 위반 글 수가 0 이다. 고른 한국어 문장이 모두 목록에 있다(목록이 고르기 대상 사전을 덮는다). 대조 글은 위반이 1건 이상이고 그 `ruleId` 가 그 규칙 id 다.

#### TC-result-expectation-gap-026 한국어 밖 언어 판의 결과 문장 글이 바꾸기 전과 같다
verifies: AC-result-expectation-gap-023; oracle: golden

- 전제: TC-result-expectation-gap-024 의 골든. 한국어 밖 로캘은 `en` 이다(ADR-0014).
- 동작: 입력마다 `dumpSelection(input, 'en', SELECTION_REFERENCE_TIME)` 의 구획별 `texts` 를 골든 `en` 과 견주어 다른 문장 수를 센다. 같은 입력의 `buildResultReading(input, 'en', …)` 문장 글 전부가 골든 `en` 의 글 목록에 드는지 본다.
- 관측 결과: 다른 문장 수가 0이다. 결과 읽기의 `en` 문장 글이 모두 골든에 있다. 배치와 접힘은 TC-result-expectation-gap-001·003 의 `en` 렌더가 본다.

#### TC-result-expectation-gap-027 다른 브라우저가 보낸 저장·취소 요청은 거부되고 기록이 그대로다
verifies: AC-result-expectation-gap-024; oracle: integration

- 전제: 메모리 저장소 seed 에 `R_MAIN`·`k1`·`yes` 1건. `getReactionStore` 를 그 저장소로 대체하고 `saveReaction`·`clearReaction` 에 `vi.spyOn` 을 건다. 다른 브라우저 문맥 (가)·(나)·(다).
- 동작: 문맥마다 route `POST`(`app/api/result-reactions/route.ts`)에 `content-type: application/json`, 그 문맥의 Cookie 헤더로 `{ resultId: R_MAIN, itemKey: k2, op: 'save', value: 'yes' }` 와 `{ resultId: R_MAIN, itemKey: k1, op: 'clear' }` 를 보낸다. 대조로 창작자 문맥에서 같은 두 요청을 새 seed 저장소에 보낸다.
- 관측 결과: 다른 브라우저 문맥의 여섯 응답이 모두 403 이고 본문이 `{ status: 'error', code: 'forbidden' }` 이며 다른 항목의 반응을 싣지 않는다. 그동안 `saveReaction`·`clearReaction` 호출이 0회이고 저장소가 `k1`·`yes` 1건으로 요청 전과 같다. 대조의 두 응답은 200 `saved`·`cleared` 다.

#### TC-result-expectation-gap-028 다른 브라우저로 결과를 열면 반응 항목과 저장된 반응 값이 화면과 응답에 없다
verifies: AC-result-expectation-gap-033; oracle: integration

- 전제: 메모리 저장소 seed 에 `R_MAIN`·`k1`·`yes`, `R_MAIN`·`k2`·`no`. 로캘 `ko`·`en`, 다른 브라우저 문맥 (가)·(나)·(다). `listReactions` 감시.
- 동작: 먼저 창작자 문맥으로 렌더하고(공유 캐시 리스크 대조, ADR-0016 3절) 이어 같은 결과를 다른 브라우저 문맥마다 렌더한다.
- 관측 결과: 다른 브라우저 렌더마다 `ux.result_expectation_gap.03.` 로 시작하는 Key 요소가 0개이고 `aria-pressed` 속성을 가진 요소가 0개다. HTML 원문에 `k1`·`k2` 키 문자열과 그 로캘 `REACTION_MESSAGES` 의 heading·saved·clearHint 글이 0건이다. 다른 브라우저 렌더 동안 `listReactions` 호출이 0회다(저장 값을 읽지 않으므로 어느 응답 페이로드에도 담길 수 없다). 창작자 렌더는 TC-result-expectation-gap-033 의 모양이다.

#### TC-result-expectation-gap-029 반응 저장이 든 판의 처리방침에 반응 기록 항목이 있다
verifies: AC-result-expectation-gap-025; oracle: integration

- 전제: 로캘 `ko`·`en` 둘 다 이 TC 의 통과 조건이다(Q-result-expectation-gap-28 답대로, 영어 판을 빼고 한국어 판만으로 통과시키지 않는다). `ko` 는 TASK-0a 가 ADR-0020 N절에 적은 개인정보처리방침 판 목록(`KR.ko` 와 다른 `<국가>.ko`)마다 기존 판 고르기 시험이 나라를 주는 방식으로 돈다. `en` 은 공통 영어 판 `GLOBAL.en` 이고, 영어가 켜진 문맥은 테스트 파일 안에서 `isGlobalLaunchEnabled` 를 `vi.mock` 해 true 를 내게 하고 파일 끝에서 되돌린다(ADR-0020 6절 `privacyPageElement` 주석·7절 전제). CI job 환경 값(`GLOBAL_LAUNCH`·`ENABLED_LOCALES`)에 기대지 않는다.
- 작성 시점: 이 TC 는 global-launch 의 `GLOBAL.en` 판 코드(ADR-0014 판 고르기와 `GLOBAL.en.json`)가 main 에 머지되고 epic root 가 그것을 담은 뒤에 쓴다(ADR-0020 2절 「작업 대기」). 그 전에는 `en` 개인정보처리방침을 렌더할 길이 없어 TC 를 쓰지 않고, `ko` 쪽만 먼저 쓰거나 `en` 경우를 `skip`·`todo` 로 두어 green 을 만들지 않는다. 작성 task 는 처리방침 항목 task 와 같은 global-launch 머지 대기에 묶인다.
- 동작: 로캘과 판마다 `privacyPageElement(locale)` 를 렌더한다. 대조로 이용약관·환불 정책 slug 페이지를 같은 로캘로 렌더한다. `apps/web/i18n/legal/result-reaction-privacy.json` 을 읽어 `REACTION_PRIVACY_MESSAGES` 와 견준다.
- 관측 결과: `ko`·`en` 의 판마다 `04.reaction_privacy_item` 이 정확히 하나이고 기존 「이전 판」 접힘 안이 아니다. 그 안 `04.reaction_privacy_heading`·`04.reaction_privacy_fields`·`04.reaction_privacy_purpose`·`04.reaction_privacy_retention` 텍스트가 그 로캘 `REACTION_PRIVACY_MESSAGES` 값과 같고(조항 번호 머리가 붙은 판은 그 머리 뒤가 같다) `ko` 는 1절 문구 규칙의 제목·머리말이다. `en` 렌더의 항목 텍스트가 `REACTION_PRIVACY_MESSAGES.ko` 값과 다르다(한쪽 값으로 대신 채우지 않음, ADR-0014). JSON 파일 값과 상수가 같고 `ko`·`en` 두 키가 모두 네 칸을 가진다. 대조 페이지에는 `04.*` Key 요소가 0개다.

#### TC-result-expectation-gap-030 다시 묻기 기록에 바꾸기 전·뒤 기대와 다른 결과 수가 있고 뒤 수가 적다
verifies: AC-result-expectation-gap-027; oracle: device_manual

- 전제: 화면 변경 운영 배포(D)가 끝났고 운영자가 같은 지인들에게 다시 물었다(ADR-0020 2절 측정).
- 동작: 서명자가 Source `.planning/epics/result-expectation-gap/deploy-checklist.md` 의 「다시 묻기 기록」 항목과 바꾸기 전 수의 출처(two-pager·elicitation-log)를 연다.
- 관측 결과: 항목 상태가 확인됨이고 물은 날짜(D 뒤), 물은 지인 수, "운세를 기대했는데 다른 것이 나왔다" 고 말한 수가 바꾸기 전과 뒤로 있으며 뒤 수가 바꾸기 전 수보다 적다. 서명(`sdlc sign`)의 `result` 는 이 판정이다.

#### TC-result-expectation-gap-031 다시 묻기 기록에 읽기 쉽다고 말한 수가 바꾸기 전보다 많다
verifies: AC-result-expectation-gap-028; oracle: device_manual

- 전제: TC-result-expectation-gap-030 과 같은 체크리스트 항목.
- 동작: 서명자가 같은 항목의 "끝까지 읽기 쉽다" 수를 읽는다.
- 관측 결과: 바꾸기 전과 뒤 수가 모두 있고 뒤 수가 바꾸기 전 수보다 많다.

#### TC-result-expectation-gap-032 배포 뒤 같은 길이 기간의 전환 비율이 실결제를 연 뒤 배포 전까지보다 높다
verifies: AC-result-expectation-gap-029; oracle: device_manual

- 전제: 체크리스트에 P(「실결제를 연 시각」 근거 포함)와 D 가 적혀 있고 D + (D − P) 가 지났다.
- 동작: 서명자가 「전환 대조 측정」 항목을 연다. 항목이 비어 있으면 운영자 터미널에서 `conversion-rate --from P --to D` 와 `conversion-rate --from D --to <D + (D − P)>` 를 같은 날 돌려 두 출력과 실행 시각을 적는다.
- 관측 결과: 두 출력의 결과 수·결제 확인 결과 수·비율·`orphanPaid` 와 실행 시각이 있고 두 실행의 종료 코드가 0이며 뒤 비율이 앞 비율보다 높다. 실판매가로 내고 환불하지 않은 운영 테스트 결제 수가 함께 적혀 있다(ADR-0018 3절 리스크). 그 수가 0 이 아니면 서명 근거에 그 사실을 적는다.

#### TC-result-expectation-gap-033 결과를 만든 브라우저로 다시 열면 저장된 반응이 고른 상태로 보인다
verifies: AC-result-expectation-gap-030; oracle: integration

- 전제: 메모리 저장소 seed 에 `R_MAIN`·`k1`·`yes`, `R_MAIN`·`k2`·`no`, 다른 결과 `R_SECOND` 의 같은 첫 키에 `no`. 창작자 문맥, 로캘 `ko`. 대조로 `listReactions` 가 throw 하게 한 경우를 따로 둔다.
- 동작: `R_MAIN` 결과 페이지를 렌더한다. 대조 경우도 렌더한다.
- 관측 결과: `k1` 항목은 `03.reaction_yes` 가 `aria-pressed="true"`, `03.reaction_no` 가 `false` 이고 `k2` 항목은 반대이며 두 항목에 `03.reaction_saved` 가 있다. 나머지 항목은 두 버튼 모두 `aria-pressed="false"` 이고 `03.reaction_saved` 가 없다. 눌린 버튼마다 `aria-describedby` 가 그 항목의 `03.reaction_clear_hint` 를 가리킨다. `03.reaction_progress`·`03.reaction_error` 가 없다. 대조 경우는 페이지가 오류 없이 렌더되고 모든 항목이 고르지 않은 상태다(ADR-0016 2절 저장된 반응 읽기 실패).

#### TC-result-expectation-gap-034 저장된 선택지를 다시 누르면 기록이 지워지고 다시 열어도 고르지 않은 상태다
verifies: AC-result-expectation-gap-031; oracle: widget

- 전제: TC-result-expectation-gap-010 의 전제(빈 메모리 저장소). 같은 저장소를 `getReactionStore` 대체에도 쓴다.
- 동작: `k1` 의 맞다를 눌러 `03.reaction_saved` 를 기다린다. 맞다를 한 번 더 누른다. 새로 열기로 `resultPageElement('ko', R_MAIN)` 을 창작자 문맥으로 서버 렌더하고, 그 페이지가 넘기는 값과 같은 `saved = await store.listReactions(R_MAIN)` 로 `ReactionList` 를 새로 마운트한다. 새 마운트에서 `k1` 의 아니다를 누른다.
- 관측 결과: 둘째 요청 본문이 `{ op: 'clear' }` 이고 응답 뒤 저장소의 `R_MAIN`·`k1` 기록이 0건이며 두 버튼이 `aria-pressed="false"`, `03.reaction_saved` 가 없다. 서버 렌더 HTML 의 `k1` 항목 두 버튼이 `aria-pressed="false"` 다. 새 마운트에서 아니다를 누른 뒤 저장소에 `k1`·`no` 1건이 생기고 아니다가 `aria-pressed="true"` 다.

### 3. 비기능 검증

NFR 은 TC, CI 체크(CIC), 수동 검증 가운데 하나로 덮는다. 수동이면 PRD 의 그 NFR 링크 줄에 `verification: manual` 과 `verification-reason` 을 적는다.

- NFR-result-expectation-gap-04 는 아래 TC 가 `verifies` 로 잇는다. 인수 테스트 경로 아래 있어 ADR-0020 7절의 CIC-0002(비필수 acceptance job)에서 돈다.
- NFR-result-expectation-gap-01·02·03 은 PRD 링크 줄에 `verification: manual` 과 사유가 있다. 그 AC(027·028·029)는 2절 TC-result-expectation-gap-030·031·032 의 운영 서명으로 덮고, 전환 대조 쿼리의 셈은 TC-result-expectation-gap-020·021·022 가 본다. 세 서명은 D 뒤에야 남길 수 있어 그때까지 S5 는 사람이 만든 면제(WVR)로 넘긴다.

#### TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다
verifies: NFR-result-expectation-gap-04, AC-result-expectation-gap-026; oracle: integration

- 측정 방법: 결과 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매) × 로캘 `ko`·`en` × 창작자 문맥·다른 브라우저 문맥 (가) 열두 경우마다 메모리 저장소를 새로 seed 해 렌더한다. 출생 시각 없음 안내가 덩어리 수를 바꾸지 않는지 보려고 `R_MAIN` 에 `birthTimeKnown: false` 를 준 변형(`withReading`)으로 사지 않음 × `ko` × 두 문맥 두 경우를 더한다(Q-result-expectation-gap-32 답). 경우마다 (1) `01.result_body` 의 직계 자식 가운데 `data-ux-key` 가 `RESULT_BODY_CHUNK_ELEMENTS` 에 드는 요소 수(빈 덩어리 요소가 없으므로 예외 없이 센다, ADR-0016 2절 접힘 밖 덩어리 세기), (2) `01.result_body` 직계 자식 가운데 그 넷과 `02.section_list` 밖의 요소 수, (3) 페이지 본문(`main`) 안에서 `01.result_body` 밖이고 숨은 조상이 없는 `p`·`li`·`blockquote`·`article` 요소 수를 센다. 덩어리 수는 (1) + (2) + (3) 이고 `접힘 밖 덩어리: <n> (<경우>)` 한 줄로 출력한다. 접힌 구획의 제목(`02.section_toggle`)은 세지 않는다. 먼저 `RESULT_BODY_CHUNK_ELEMENTS` 가 `01.fortune_summary`·`01.paid_slot`·`01.type_block`·`03.reaction_list` 넷인지 본다. 대조로 연 구매 경우의 `01.paid_slot` 안 `li`·`p` 수가 1 이상인지 본다(덩어리 안 줄 수가 개수를 바꾸지 않는다는 세는 법이 실제 많은 줄에서 돈다는 확인).
- 기준값: 열네 경우 모두 덩어리 수 n ≤ 5 이다. `ko` 세 구매 상태와 `en` 열기 전·연 구매는 창작자 문맥 (1) = 4, 다른 브라우저 문맥 (1) = 3 이다(판매가 닫힌 `en` 에서도 산 결과는 자리가 있다, UXDR-0020). `en` 사지 않음은 `01.paid_slot` 이 없어 각각 3·2 이고 `data-empty` 속성을 가진 요소가 0개다. 모든 경우 (2) = 0 이다. 출생 시각 없음 변형의 (1)·(2)·(3) 은 같은 문맥의 `ko` 사지 않음 경우와 같다(`01.birth_time_notice` 는 `01.fortune_summary` 안이라 (3) 에 들지 않는다).

### 4. 실행 환경

- 테스트 루트: widget·golden TC 는 `test/acceptance/result-expectation-gap/`, integration TC 는 `integration_test/acceptance/result-expectation-gap/` 에 둔다. 유료 안내 자리 골든은 `test/acceptance/result-expectation-gap/__golden__/` 에 둔다. 선택 골든 `selection-base.json` 은 ADR-0019 대로 `apps/web/server/results/__fixtures__/` 에 있고 TC-result-expectation-gap-024·026 이 읽기만 한다. 두 루트는 Product `pipeline.yaml` 의 `trace.test_roots`(`test/`·`integration_test/`) 아래이고 ADR-0020 7절 CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 돈다.
- 영어 켜기 대입 검사(Q-result-expectation-gap-37 답대로 [log:38]): S4b 리뷰가 `rg -n 'process\.env\.ENABLED_LOCALES\s*=' test/acceptance/result-expectation-gap integration_test/acceptance/result-expectation-gap` 로 0줄인지 본다. 대상은 이 에픽 두 폴더뿐이다. 이 에픽 전부터 대입을 쓰던 fortune-calendar 인수 시험 네 파일은 이 검사 대상이 아니고 이 조건 때문에 고치지 않는다.
- 인수 테스트 가르기: vitest 에는 태그가 없어 경로로 가른다. CIC-0001 은 `--exclude '**/acceptance/**'` 로 뺀다(ADR-0020 7절). ADR-0019 의 비인수 단위 시험 둘(골든·문체)은 TC 가 아니고 TC-ID 를 달지 않는다.
- 실행기: vitest. widget·golden TC 파일은 머리에 `// @vitest-environment jsdom` 을, integration TC 파일은 `// @vitest-environment node` 를 둔다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
- 시간대: 테스트는 `TZ` 를 정하지 않는다. CI 실행기(UTC)와 로컬 게이트(KST)에서 같은 단언이 돈다. 한쪽만 red 면 시간대 의존 결함이다(ADR-0020 7절).
- 시험 DB: TC-result-expectation-gap-012·018·019·020·022 는 기존 대역 `sqliteD1()`(이 에픽 이관까지)을, TC-result-expectation-gap-022 는 `sqliteD1UpTo` 도 쓴다. TC-result-expectation-gap-012·018 은 임시 디렉터리 파일 구현으로도 돈다. 다른 TC 는 메모리 구현이다.
- 결과 소유 쿠키의 HMAC 키는 기존 시험이 쓰는 시험 값 방식을 따른다. 시험이 운영 키나 새 CI 환경 값을 쓰지 않는다(ADR-0020 7절).
- 도구 판: Node, vitest, React Testing Library, jsdom 판은 Source lockfile 의 기존 고정 판을 따른다. device_manual 확인은 운영자 터미널과 배포 체크리스트로 한다.
- 외부 호출: 운영 저장소와 결제 대행사에는 닿지 않는다. widget TC 의 `fetch` 는 반응 다리이고 그 밖의 네트워크 호출은 막는다.

### 5. 회귀 보존

- open-to-unlock 인수 테스트 전부: 유료 리포트 자리 안의 열기 전·열어보기·연 뒤 표시, `/api/open-step/open`, 결제 진입 동작을 이 에픽은 바꾸지 않는다(REQ-result-expectation-gap-006, ADR-0016 2절 `paid_slot`). 그 TC 가 결과 페이지에서 자리의 문서 위치(예: 결과 본문의 몇째 블록)를 단언하면 위치만 고치고 Key·문구·상태 단언은 그대로 둔다.
- 판매가 닫힌 영어 판의 유료 안내 자리 시험(UXDR-0018, ADR-0021): 사지 않은 결과는 자리가 응답에 없다는 단언 그대로다. 산 결과(열기 전·연 구매)에서 자리가 없기를 단언하던 줄은 자리가 운세 요약 바로 다음에 그 구매 상태의 표시로 있고 결제 화면 진입·가격이 0개라는 단언으로 바꾼다(Q-result-expectation-gap-34 답대로 [log:35], UXDR-0020, ADR-0016 「기존 인수 시험 맞추기」). TC-result-expectation-gap-006·007·035 의 `en` 기대값이 이 동작이다.
- 이 에픽의 결과 순서 시험과 결제 진입 골든(Q-result-expectation-gap-35 답대로 [log:36]): 순서 시험은 그 결과에서 만들어지지 않는 구획(성별 없는 결과의 대운 구획 등)을 요구하지 않게 고치고(TC-result-expectation-gap-003 「기대 구획 목록」), 결제 진입 골든은 결과 아이디 단언 없이 지금 렌더 그대로 다시 뽑는다(TC-result-expectation-gap-008, Q-result-expectation-gap-36 답대로 [log:37]). 결제 진입 폼은 바꾸지 않는다. 구현을 시험에 맞추지 않는다.
- fortune-calendar·seo-geo-aeo 인수 테스트 가운데 결과 페이지 안 위치나 접힘 밖 노출을 단언하는 것(Q-result-expectation-gap-33 답대로 [log:34], ADR-0016 「기존 인수 시험 맞추기」): 이 에픽 task 가 새 배치(본문 순서, 접힘, 빈 구획 빼기)에 맞춰 그 단언 줄만 고친다. 그 TC 가 보는 AC 의 뜻(무엇이 페이지에 있는가, 무엇이 응답에 없는가)과 TC-ID 앞머리·시험 이름은 바꾸지 않는다. fortune-calendar 의 올해 영역·올해 상세 자리·지난해 목록·그룹 자리·남은 판 자리는 ADR-0016 2절이 접힌 구획 안에 두기로 했다(ADR-0016 N절 상류 확인 요청). HTML 에 담겼는지 보는 단언은 그대로 서고 "보인다" 를 보는 단언은 그 구획을 펼친 뒤로 옮긴다. 고치면 AC 의 뜻이 바뀌는 단언은 고치지 않고 TASK-0a 가 그 에픽의 CR 거리로 올린다. fortune-calendar 시험 파일을 위치 단언 때문에 고칠 때도 그 파일의 `process.env.ENABLED_LOCALES` 대입 줄은 그대로 둔다(Q-result-expectation-gap-37 답대로 [log:38], 4절 대입 검사는 이 에픽 폴더에만 건다). 고친 시험 파일과 단언 목록은 TASK-0a 가 ADR-0016 N절에 적는다. 이 에픽의 S5 는 CIC-0002 리포트와 로컬 실행으로 판정하므로 그 시험들이 S4b 안에서 green 이어야 한다(ADR-0020 7절).
- 기존 교차 비교 `details` 접힘 시험: 새 접힘 모양으로 바뀌어 이 에픽 task 가 고친다(ADR-0016 3절 Negative). 시험의 뜻(교차 비교는 처음에 접혀 있다)은 그대로 남긴다.
- 기준 시각을 2026-09-06 으로 고정한 기존 결과 계산·문장 고르기 시험: 고르는 규칙을 바꾸지 않으므로 판정 기대값은 그대로다. 한국어 문장 글을 기대값으로 담은 시험은 다시 쓰기 task 가 새 글로 고치고 `en` 기대값은 그대로다.
- 기존 결과 지우기 시험: 반응 지우기가 같은 batch 에 더해질 뿐 결과 행·소유 쿠키·`onResultDeleted` 기대값은 그대로다(ADR-0017 2절).
- 운영 스크립트 시험(ADR-0003 `ratePercent` 등): 같은 계산을 다시 내보내면 기존 기대값 그대로다(ADR-0018 N절).
- 약관 페이지 시험(UXDR-0004 「이전 판」 접힘, ADR-0014 판 고르기): 이용약관·환불 정책은 그대로다. 개인정보처리방침은 개정일과 지난 판이 하나 늘 수 있어 그 기대값만 이 에픽 task 가 고친다(ADR-0020 2절).
- global-launch 약관 시험과 영어 화면 시험(영어가 꺼진 지금 운영 동작, `en` 약관 페이지 404, ADR-0021 의 영어 유료 판매 닫힘): 1절 「영어 문맥」 의 `enabledLocales()`·`isGlobalLaunchEnabled` 모듈 대체는 이 에픽 테스트 파일 안에서만 걸고 끝에서 되돌린다. 영어가 꺼진 문맥을 보는 기존 시험의 기대값은 그대로다(ADR-0020 7절 전제).
- 이관 시험: 이 에픽 이관은 표 하나와 색인 하나만 더한다. 그 앞 번호까지의 칸·표 목록이 그대로여야 TC-result-expectation-gap-022 가 기대는 "이 에픽 전 저장소" 가 선다.

### N. Notes(원문)

1. 2026-10-23 첫 반복. 입력 사본에 findings 가 없었다. questions.md 에 `[S3]` 표지 질문이 없어 반영할 답이 없다.
2. AC 마다 TC 가 하나 이상 있다(AC-result-expectation-gap-001~033 전부). NFR-result-expectation-gap-04 는 TC-result-expectation-gap-035, 01~03 은 PRD 의 `verification: manual` 이다. TC 번호는 AC 순서로 매겼고 AC-032·033 은 같은 요구의 TC 옆에 두었다. 다음 새 TC 는 036 부터다.
3. ADR 6절에 없어 S4a TASK-0a 가 확인해 ADR N절에 적어야 TC 가 끝까지 닿는 것(엔지니어 확인 요청, 제안 표지 `[S3]`):
   - 기존 D1·파일 `Store` 의 생성 함수와 개인 결과 행을 만드는 메서드. TC-result-expectation-gap-018·019·020·022 가 결과 X·Y·Z·c00~c11 을 만들 때 쓴다. ADR-0017 6절은 `deleteResult` 만 적었다. 선택지: ADR-0017 6절 `Store` 줄에 결과 저장 메서드 시그니처를 더한다 / 테스트가 결과 표에 SQL 로 바로 넣는다(파일 구현은 같은 길이 없어 앞쪽을 권한다).
   - `sqliteD1UpTo(n)`(fortune-calendar 테스트 계획 5절이 쓰는 이관 번호까지 적용한 대역)와 이 에픽 이관 번호. TC-result-expectation-gap-022 의 "이 에픽이 더하는 표를 비운 저장소" 를 이것으로 만든다. 대역이 없으면 `sqliteD1()` 에서 `drop table result_reactions` 한 db 로 대신한다.
   - ADR-0001 `Clock` 의 꼴(반응 다리가 실제 시각을 내는 대역을 만든다)과 기존 luck-deep 가격 상수 이름(`LUCK_DEEP_AMOUNT`).
   - 사기 전 결제 진입 요소의 꼴(링크·폼)과 UX-open-to-unlock-01 Key 목록. 이 입력 사본에는 open-to-unlock 레지스트리가 없어 TC-result-expectation-gap-006·007·008 은 그 Key 를 이름으로만 적었다. TASK-0b 가 open-to-unlock 테스트 계획의 상수를 그대로 가져온다.
4. 이 입력 사본에는 화면 명세(UX-result-expectation-gap-01~04)가 없다. 문구 기대값은 UXDR-0015~0017 과 ADR-0016·0017·0020 6절 메시지 주석에 글자로 나온 것만 1절에 적었고, 나머지(`en` 반응 문구 대부분, 처리방침 항목 본문)는 메시지 상수와 견준다. 화면 명세 3절 표와 상수가 다르면 화면 명세가 정본이고 TC 의 문구 상수를 고친다.
5. TC-result-expectation-gap-021 은 저장소 없이 행을 바로 만든다. 기존 구매 표에는 luck-deep 이 대상마다 한 행이라는 유일성이 있어(fortune-calendar 테스트 계획 5절) D1 에 같은 결과의 결제 확인 luck-deep 둘을 넣을 수 없을 수 있다. AC-result-expectation-gap-018 은 쿼리 정의를 보는 픽스처라 순수 함수 `computeConversion` 으로 판정한다. 파일 구현은 그런 두 행을 담을 수 있으므로 셈의 결과당 한 번은 여전히 지켜야 한다. PRD 문장을 바꿀 일은 아니다.
6. TC-result-expectation-gap-023 은 Next.js 가 응답을 기다리는 동안 `loading.tsx` 를 보인다는 프레임워크 동작에 기대어 그 표시 자체만 렌더한다. 실제 지연 이동은 jsdom 에서 재현하지 않는다. `Loading` 이 인자와 결과 데이터를 받지 않는다는 것이 담을 길이 없다는 근거다(ADR-0016 2절).
7. TC-result-expectation-gap-028 은 HTML 만 본다. `react-dom/server` 는 RSC 페이로드를 만들지 않으므로 페이로드 쪽은 `listReactions` 호출 0회와 `ReactionList` 가 렌더 트리에 없다는 것으로 판정한다(ADR-0016 2절 창작자가 아닐 때의 응답). 운영 응답의 `Cache-Control` 은 ADR-0020 배포 뒤 확인 몫이다.
8. `baseline: green` 은 붙이지 않았다. 바꾸기 전과 같음을 보는 TC 셋(008·024·026)도 새 Key(`01.paid_slot`)나 새 심볼(`dumpSelection`·골든 파일)에 기대어 작성 직후 red 다. 골든 task(ADR-0019)가 TASK-0b 보다 먼저 머지되면 TC-result-expectation-gap-024·026 은 작성 직후 green 일 수 있다. 그때는 S4a 순서를 보고 이 두 TC 에 `baseline: green` 을 붙이는 판을 다시 승인받는다.
9. 상류 결함은 찾지 못했다. PRD 문장을 바꾸거나 새 AC 를 요구하는 것이 없다. ADR-0016 N절(fortune-calendar 자리)·ADR-0018 N절(테스트 결제 정의)의 상류 확인 요청은 답이 와도 이 계획의 기대값(덩어리 수, 10·2·20%)을 바꾸지 않는다. ADR-0018 의 (b)·(c) 가 골라지면 TC-result-expectation-gap-020·022 의 테스트 결제 픽스처를 고친다(Q-result-expectation-gap-29 답으로 (a) 소액 기준이 쓰여 지금은 해당 없다, N절 11).
10. 2026-11-02 S3 재진입 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. `[S3]` 표지 질문 Q-result-expectation-gap-28 답(「영어 판이 열릴 때까지 이 항목 작업을 기다린다」, [log:29])을 옮겼다. TC-result-expectation-gap-029 는 `ko`·`en` 둘 다 통과 조건으로 두고(한국어 판만으로 통과시키지 않는다), 작성 시점을 global-launch 의 `GLOBAL.en` 판 코드가 epic root 에 든 뒤로 묶었으며(ADR-0020 2절 「작업 대기」), `en` 문맥은 `isGlobalLaunchEnabled` 모듈 대체로 만든다고 적었다. 5절에 global-launch 약관 시험 보존 줄을 더했다. 1절 문구 정본과 N절 4 에 남아 있던 임시 번호(9002·9003·9005)를 붙은 번호(UXDR-0016·0017, ADR-0017·0020)로 고쳤다. 이 답은 AC-result-expectation-gap-025 의 언어 판 범위를 바꾸지 않아 상류 결함이 아니고 다른 TC 의 기대값도 그대로다. 운영 배포 대기(D 가 영어 처리방침 열림 뒤)는 TC-result-expectation-gap-030~032 의 서명 시점을 늦출 뿐 판정 기준을 바꾸지 않는다.
11. 2026-11-02 S3 재진입(Q-result-expectation-gap-29 답 뒤) 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. `[S3]` 표지 질문 Q-result-expectation-gap-29 답(「기준 999원으로 내림」, [log:30])과 그에 맞춘 ADR-0018 의 `TEST_PAYMENT_MAX_AMOUNT.KRW` 999 를 옮겼다. 상세 리포트 실판매가가 1000원이라 옛 TC-result-expectation-gap-020 의 "실판매가는 1000 초과" 전제와 `isTestPayment` 경계(1000 → 참)는 실구매를 테스트 결제로 쳤다. 고친 것: TC-result-expectation-gap-020 전제를 "`TEST_PAYMENT_MAX_AMOUNT.KRW` 가 999 이고 실판매가는 그 기준값 초과" 확인으로 바꾸고 결제 확인 행의 기본 금액을 `LUCK_DEEP_AMOUNT` 로 적었다. 경계 시험 값을 999 → 참, 1000 → 거짓, `LUCK_DEEP_AMOUNT` → 거짓, USD 100 → 거짓으로 바꿨다. TC-result-expectation-gap-022 에 같은 금액과 기준값 확인을 적었다. 테스트 결제 픽스처 c05(`amount` 100)와 기대 수(10·2·20%)는 그대로다. 이 답은 REQ-result-expectation-gap-014·AC-result-expectation-gap-017·019 의 문장을 바꾸지 않아 상류 결함이 아니다. 다른 TC 는 바꾸지 않았다.
12. 2026-11-02 S3 재실행 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. `[S3]` 표지 질문은 Q-result-expectation-gap-28·29 둘뿐이고 답([log:29]·[log:30])은 N절 10·11 에서 이미 옮겼다. 그 뒤 새 답이나 새 질문은 없다. 이번 입력의 ADR-0016~0020 6절 시그니처(`resultPageElement`·`creatorCookieHeader`·`readRequestCookieHeader`, `createMemoryReactionStore` 의 `failNext`, `CONVERSION_READ_COLUMNS`·`TEST_PAYMENT_MAX_AMOUNT.KRW` 999, `dumpSelection`·`selection-base.json`, `privacyPageElement`)와 7절의 골든 TC 목록(008·024·026), UXDR-0016 2절 문구를 이 계획 1절·2절과 다시 대조했고 어긋난 곳이 없어 TC 기대값을 바꾸지 않았다. AC-result-expectation-gap-001~033 은 모두 TC 로, NFR-result-expectation-gap-04 는 TC-result-expectation-gap-035 로 덮인다. N절 3 의 엔지니어 확인 요청은 ADR 6절에 아직 들지 않아 그대로 남긴다.
13. 2026-11-02 S3 재진입(Q-result-expectation-gap-30~33 답 뒤) 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. 옮긴 것:
   - Q-30(S2 표지, 재승인된 PRD 로 들어옴): TC-result-expectation-gap-002 를 새로 썼다. AC-result-expectation-gap-002 의 4문장·2문장 픽스처를 `withReading` 으로 사람이 경계를 적은 글로 만들고, 이달 운세(`monthFortune`)·번갈아 모으기·`short` 를 뺐다. `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`(ADR-0016 6절)를 본다. 문장 경계 기대값은 사람이 적은 목록이고 `splitFortuneSentences` 를 오라클로 쓰지 않는다(ADR-0016 2절). 소수점·줄바꿈·끝 부호 없음·줄임표·공백만 경계 사례를 더했다. 1절 문구의 운세 요약 제목을 `올해의 운세`·`Your year ahead` 로 고쳤다.
   - Q-31: TC-result-expectation-gap-003 에 문장이 0개인 구획을 빼는 단언을 더했다.
   - Q-32: TC-result-expectation-gap-002 에 `01.birth_time_notice` 의 자리(운세 요약 안, 요약 목록 밖)와 요약 줄로 세지 않음을, TC-result-expectation-gap-035 에 출생 시각 없음 변형의 덩어리 수가 그대로임을 더했다. 1절 문구에 birthTimeNotice 를 더했다.
   - Q-33: 1절 「영어 문맥」 을 더해 `en` 렌더를 ADR-0021 `enabledLocales()` 모듈 대체로 연다(TC-result-expectation-gap-029 도 이것을 따른다). ADR-0021 로 영어 화면의 유료 판매가 닫혀 `en` 의 `01.paid_slot` 은 `data-empty="true"` 빈 요소다(ADR-0016 2절). 그래서 TC-result-expectation-gap-006·007 의 `en` 기대값을 빈 자리로, TC-result-expectation-gap-008 골든을 `ko` 세 상태로 줄였고(지금 main 의 `CheckoutOpenStepBlock` 판), TC-result-expectation-gap-035 의 `en` 덩어리 수를 창작자 3·다른 브라우저 2 로 적었다. 5절에 fortune-calendar·seo-geo-aeo 인수 시험을 이 에픽에서 고치는 범위를 적었다.
   - 상류 결함: 없다. 다만 AC-result-expectation-gap-006 은 「유료 상품 안내와 결제 화면 진입이 펼침 조작 없이 보인다」 고 언어 판을 가리지 않는데, `en` 에서는 ADR-0021 때문에 진입이 없다. 이것은 ADR-0016 N절 상류 확인 요청(영어 화면의 유료 안내 자리)과 같은 것이고 그 답이 (a)·(c) 면 이 계획 그대로, (b) 면 AC 가 로캘별로 바뀌어 `[S2]` CR 이다. 이 계획은 제안 (a) 를 따랐다.
   - TC 번호와 `verifies` 는 바꾸지 않았다. 다음 새 TC 는 036 부터다.
14. 2026-11-02 S3 재진입(Q-result-expectation-gap-34·35 답 뒤) 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. 새로 답이 난 `[S3]` 질문은 Q-34 「산 사람에게는 보임」 [log:35] 과 Q-35 「시험을 고침」 [log:36] 둘이고, 디자이너가 UXDR-0020(임시 번호, `0020-paid-slot-for-buyers-when-sales-off.md`)을, 엔지니어가 ADR-0016 2절·6절(`shouldOmitPaidOffer`, `paidSlotShown`, 빈 `data-empty` 요소 걷음)을 고쳤다. N절 13 의 `en` 빈 `01.paid_slot`(`data-empty`) 기대값은 이 판에서 없어졌다. 고친 것:
   - Q-34: 1절 「영어 문맥」 에 `en` 자리 규칙을 적었다. TC-result-expectation-gap-001 은 `en` 사지 않음에서 `01.paid_slot` 이 없고 운세 요약 다음이 유형 이름·그림이라고 고쳤다. TC-result-expectation-gap-006 은 AC-result-expectation-gap-006 을 판매가 열린 `ko` 에서 보고(UXDR-0020 N절·ADR-0016 N절의 읽기), `en` 은 사지 않음·결제 확인 전·환불 세 경우 모두 자리가 요소째 없음을 본다(ADR-0016 3절 리스크 「`purchased` 판정」 이 요구한 세 픽스처 가운데 사지 않음 쪽). TC-result-expectation-gap-007 은 `en` 의 열기 전·연 구매에서도 자리가 운세 요약 바로 다음에 그 구매 상태 표시로 있고 결제 진입·가격이 없으며 자리 안 Key 목록이 `ko` 와 같다고 고쳤다. TC-result-expectation-gap-035 의 `en` 덩어리 수를 사지 않음 3·2, 산 결과 4·3 으로 나눴다.
   - Q-35: TC-result-expectation-gap-003 에 기대 구획 목록을 픽스처 결과 읽기에서 만든다는 단언(대운 구획이 없는 결과 포함)을, TC-result-expectation-gap-008 에 사지 않음 골든이 고정 결과 id 가 든 결제 진입 렌더이고 옛 골든을 버린다는 것을 더했다.
   - 5절에 판매가 닫힌 영어 판 자리 시험과 Q-35 두 시험을 고치는 범위를 더했다.
   - 상류 결함: 찾지 못했다. N절 13 마지막 줄의 AC-result-expectation-gap-006 언어 판 문제는 UXDR-0020 이 닫았다. 판매가 닫힌 판의 사지 않은 결과는 바꾸기 전에도 자리가 없었다고 보고 AC-006 을 판매가 열린 판에서 판정한다. 검토가 이 읽기를 받지 않으면 AC-006 에 판매가 열린 판이라는 조건을 다는 `[S2]` 질문이 된다. 그때는 TC-result-expectation-gap-006 의 `ko` 단언이 그대로 서고 `en` 단언은 UXDR-0020 몫으로 남는다.
   - TC 번호와 `verifies` 는 바꾸지 않았다. 다음 새 TC 는 036 부터다.
15. 2026-11-02 S3 재진입(Q-result-expectation-gap-36·37 답 뒤) 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. 새로 답이 난 `[S3]` 질문은 Q-36 「단언을 빼고 골든 재추출」 [log:37] 과 Q-37 「이 에픽 폴더로 좁힘」 [log:38] 둘이고 엔지니어가 ADR-0016 1절·2절 「기존 인수 시험 맞추기」, 인프라가 ADR-0020 7절 CIC-0002 줄을 그에 맞춰 고쳤다. 고친 것:
   - Q-36: TC-result-expectation-gap-006 에서 「진입 값이 `R_MAIN` 결과 id 를 담는다」 단언을 빼고, AC-result-expectation-gap-006 의 「그 결과의 결제 화면이 열린다」 를 ADR-0016 의 읽기대로 진입을 제출한 뒤 luck-deep 결제 화면이 열리고 그 흐름의 구매 기록 `target_id` 가 그 결과 id 인지로 보는 단언을 더했다(`R_SECOND` 대조 포함). 그 제출 길은 ADR-0016 6절에 없어 TASK-0a 가 N절에 적는 길을 쓴다(N절 3 의 엔지니어 확인 요청과 같은 묶음). TC-result-expectation-gap-008 에서 사지 않음 골든의 결과 id 확인을 빼고 지금 렌더 그대로 다시 뽑는다고 고쳤다. 5절 결제 진입 골든 줄도 같게 고쳤다.
   - Q-37: 1절 「영어 문맥」 에 `process.env.ENABLED_LOCALES` 대입 0줄 조건을 이 에픽 두 인수 시험 폴더에만 건다고 적고, 4절에 그 검사 명령과 대상을, 5절 fortune-calendar·seo-geo-aeo 줄에 그 파일들의 대입 줄은 그대로 둔다고 더했다.
   - 상류 결함: 없다. 두 답은 PRD 문장을 바꾸지 않는다. 진입이 결과 id 를 마크업 밖으로도 넘기지 못하면 AC-result-expectation-gap-006 관측이 서지 않는데, 이것은 ADR-0016 N절 상류 확인 요청(제안 표지 (a) `[S2]`·(b) `[S3]`)이 이미 들고 있어 이 계획은 따로 질문을 열지 않는다.
   - TC 번호와 `verifies` 는 바꾸지 않았다. 다음 새 TC 는 036 부터다.
16. 2026-11-02 S3 재진입(Q-result-expectation-gap-38 답 뒤) 반복 1(QA 트랙). 입력 사본에 findings 가 없었다. 새로 답이 난 `[S3]` 질문은 Q-38 「결제창 요청만 확인」 [log:39] 하나이고 엔지니어가 ADR-0016 2절 결제 진입과 6절 시험 도우미 `submitPaidCheckoutEntryForTest`·`PaidEntryCheckoutObservation` 을 그에 맞춰 고쳤다. 고친 것:
   - TC-result-expectation-gap-006 「진입을 누른 결과」 에서 진입 제출 뒤 구매 기록 단언 셋(기록 1건, 상품 luck-deep, `target_id`)과 결제 화면 렌더를 빼고, `submitPaidCheckoutEntryForTest` 반환의 `checkoutOpened`·`productId`·`targetId`·`error` 를 보는 단언으로 바꿨다. `R_SECOND` 대조와 「결과 id 가 실리지 않으면 skip·todo 대신 상류 확인 요청」 줄은 그대로 두었다.
   - 1절 oracle 표의 integration 심볼에 `submitPaidCheckoutEntryForTest` 를 더했다.
   - 상류 결함: 없다. 답은 시험이 무엇을 관측하는지만 바꾸고 AC-result-expectation-gap-006 문장을 바꾸지 않는다. 다른 TC 의 기대값은 그대로다.
   - TC 번호와 `verifies` 는 바꾸지 않았다. 다음 새 TC 는 036 부터다.

## N. Notes

- 원문 머리 줄 수준을 한 단계씩 내렸다(이 사본의 2절 안에 넣으려고). 글은 바꾸지 않았다.
- 원문 N절 8 대로 이 계획은 골든 task(TASK-1)를 TASK-0b 뒤(TASK-0m 뒤)에 두어 TC-result-expectation-gap-024·026 이 작성 직후 red 다.
- 2026-11-02 S4a 재계획: 재진입 판 TC-result-expectation-gap-029 는 TASK-0b 가 쓴 첫 판(영어 판이 404 라 red)을 TASK-10(QA)이 global-launch `GLOBAL.en` 판 코드가 epic root 에 든 뒤 다시 쓴다. TASK-10 은 TC-029 를 지금처럼 `it` 하나로 두어 진입 웨이브에서 얼린 TC 별 테스트 수(1)를 바꾸지 않는다. TASK-7 은 TASK-10 뒤에 그 TC 로 검증한다.
- 2026-11-02 S4a 재계획(Q-29 뒤): Q-29 뒤 판 TC-result-expectation-gap-020·022 는 TASK-0b 가 쓴 첫 판(실판매가 1000 초과 전제, `isTestPayment(1000)` 참)을 TASK-12(QA)가 다시 쓴다. 각 TC 를 지금처럼 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다. TASK-6 은 TASK-12 뒤에 두 TC 로 검증한다.
- 2026-11-02 S4a 재계획(Q-30~33 뒤): TC-result-expectation-gap-001·002·003·006·007·008·009·028·035 는 TASK-15(QA)가 새 판 글과 1절 「영어 문맥」·「읽기 변형」 으로 다시 쓴다. 009·028 은 글이 그대로지만 `en` 렌더가 1절 「영어 문맥」 을 따라야 404 로 끝나지 않는다. 각 TC 를 지금처럼 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다. TC-029 는 TASK-10 판이 이미 `enabledLocales()`(ko·en)와 `isGlobalLaunchEnabled` 를 대체해 1절 「영어 문맥」 과 맞아 다시 쓰지 않는다. TASK-15 는 새 심볼(`splitFortuneSentences`·`pickFortuneSummary(year)`·`birthTimeKnown`·`birthTimeNotice`)을 두는 TASK-14 뒤에 둔다. 그래야 새 TC 가 import 오류가 아니라 assertion 으로 red 다. 다른 에픽 인수 시험(5절)은 TASK-5 의 배치가 들어온 뒤 TASK-16(QA)이 고친다.
- 2026-11-02 S4a 재계획(Q-34·35 뒤): TC-result-expectation-gap-001·003·006·007·008·035 는 TASK-15 판 위에서 TASK-17(QA)이 새 판 글로 다시 쓰고 사지 않음 골든을 결과 아이디가 든 렌더로 다시 뽑는다. 각 TC 를 지금처럼 `it` 하나로 둔다. TC-002·009·028 은 이 판에서 글이 바뀌지 않았다. 5절 둘째 줄(판매가 닫힌 `en` 의 산 결과 자리 단언)에 걸리는 다른 에픽 시험이 있으면 TASK-17 이 그 줄만 고친다. 위치·접힘 단언은 그대로 TASK-16 몫이다.
- 2026-11-02 S4a 재계획(Q-36·37 뒤): TASK-17 은 결과 아이디 골든을 뽑지 못해 `needs_human` 으로 멈췄고 Q-36 답이 그 단언을 걷었다. TASK-17 이 같은 PR(#313)에서 TC-006(진입 마크업 결과 id 단언 빼기, 「진입을 누른 결과」 단언 더하기)·008(사지 않음 골든을 지금 렌더 그대로, 결과 id 확인 빼기)을 이 판으로 맞추고 TC-001·003·007·035 는 Q-34·35 판 그대로 쓴다. 「진입을 누른 결과」 가 쓸 제출 길은 `context/TASK-0a.md` 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행이다. Q-37 대입 검사는 이 에픽 두 폴더에만 건다.
- 2026-11-02 S4a 재계획(Q-38 뒤): TASK-17 은 결제창 단계에서 구매 기록이 생기지 않아 TC-006 「진입을 누른 결과」 의 구매 기록 단언을 세우지 못하고 `needs_human` 으로 멈췄고 Q-38 답이 그 단언을 결제창 요청 값 관측으로 바꿨다. 관측 도우미 `submitPaidCheckoutEntryForTest` 는 `apps/web/test-support/` 에 있어 QA 쓰기 범위 밖이라 엔지니어 task TASK-18 이 짓고, TASK-17 이 TASK-18 뒤에 같은 PR(#313)에서 TC-006 을 그 도우미로 다시 쓴다. TC-001·003·007·008·035 는 앞 판 그대로다.
