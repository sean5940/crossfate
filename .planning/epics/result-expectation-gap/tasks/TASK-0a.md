<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-0a-a17688e5f632
---

# TASK-0a: ADR-0016~0020 6절의 새 모듈을 타입 기본값 스텁으로 두고 반응 표 이관과 시험 진입점 둘을 더하며 ADR N절이 맡긴 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 승인된 ADR-0016~0020 6절 공개 API 시그니처(`context/TASK-0a.md` 2절)와 각 ADR N절이 S4a·TASK-0a 에 맡긴 Source 확인. 진입 웨이브의 인터페이스 스텁이다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 테스트 계획의 자동 TC 32개를 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(모듈이 없어 import 가 깨지지 않는다). 시험 진입점 `resultPageElement` 가 지금 결과 페이지를 그대로 그려 TASK-0b 가 바꾸기 전 유료 안내 자리 골든(TC-result-expectation-gap-008)을 뽑을 수 있다. 구현 task 가 기댈 Source 대응(결과 지우기 길, 소유 쿠키 검증, 문장 사전 자리, 올해·이달 문장 수, 특징 문장 수, 로캘·약관 판)이 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `context/TASK-0a.md` 2절 6절 원문의 새 모듈 전부를 시그니처대로 만든다. 몸체는 타입 기본값이다: 함수는 빈 배열·빈 객체·`null`·`false`·빈 문자열·`0` 을, 컴포넌트는 빈 fragment 를, `handleReactionRequest` 는 `{ status: 'error', code: 'invalid_input' }` 을, `httpStatusOfReaction` 은 `400` 을, `parsePeriod` 는 두 인자를 `new Date` 로 옮긴 값을 돌려준다. 대상은 `apps/web/server/result-view/`(`result-reading-source.ts`·`result-reading.ts`·`fortune-summary.ts`·`reaction-items.ts`·`creator-check.ts`·`request-cookie.ts`·`assemble.ts`), `apps/web/components/result-layout/`(`ux-key.ts`·`messages.ts`·`ResultBody.tsx`·`FoldedSectionList.tsx`·`ResultLoadingIndicator.tsx`·`result-page-element.ts`), `apps/web/server/reactions/`(네 파일), `apps/web/app/api/result-reactions/route.ts`, `apps/web/components/reactions/`(`reaction-state.ts`·`messages.ts`·`ReactionList.tsx`·`privacy-messages.ts`·`ReactionPrivacyItem.tsx`·`privacy-page-element.ts`), `apps/web/server/metrics/`(다섯 파일), `apps/web/scripts/ops/`(`reaction-tally.ts`·`conversion-rate.ts`·`dump-selection.ts`, 종료 코드 1 을 내는 스텁), `apps/web/server/results/`(`selection-snapshot.ts`·`style-rules.ts`·`korean-sentences.ts`).
  - 시그니처가 값을 정한 상수는 스텁이어도 그 값을 둔다: `FORTUNE_SUMMARY_LINES`·`REACTION_ITEMS_MIN`·`REACTION_ITEMS_MAX`·`ITEM_KEY_PATTERN`·`PERSONALITY_SECTION_ID`·`RESULT_BODY_CHUNK_ELEMENTS`·`RESULT_REACTION_COLUMNS`·`RESULT_REACTIONS_ENDPOINT`·`CONVERSION_READ_COLUMNS`·`TEST_PAYMENT_MAX_AMOUNT`·`SELECTION_REFERENCE_TIME`. `resultUxKey` 는 6절 주석대로 문자열을 만든다(시험이 Key 를 찾는 데 쓴다). 문구 상수(`RESULT_LAYOUT_MESSAGES_*`·`REACTION_MESSAGES_*`·`REACTION_PRIVACY_MESSAGES`)와 `STYLE_RULES_KO`·`SELECTION_FIXTURE_INPUTS` 는 빈 값이다. 값은 구현 task 가 채운다.
  - `BirthFixtureInput` 은 기존 생년월일 입력 타입(`apps/web/lib/db/types.ts` 가 import 하는 `BirthInput`)을 같은 이름으로 다시 내보낸다(ADR-0019 6절 주석).
  - 시험 진입점 두 개는 몸체까지 둔다. `resultPageElement(locale, resultId)` 는 지금 `apps/web/app/[locale]/result/[id]/page.tsx` 의 기본 export 를 `params: Promise.resolve({ locale, id })` 로 불러 그 페이지가 기대는 i18n 제공자로 감싼다. `privacyPageElement(locale)` 는 지금 약관 라우트의 개인정보처리방침 slug 페이지를 같은 방식으로 감싼다. 두 페이지 몸체는 바꾸지 않는다(그래서 epic root 에서 바꾸기 전 렌더를 뽑을 수 있다). 감싸는 방식은 open-to-unlock 의 `refundPolicyPageElement` 와 같다.
  - 반응 표 이관 `apps/web/migrations/0006_result_reactions.sql` 을 ADR-0020 6절 SQL 두 문장 그대로 만든다. 기존 표·칸은 바꾸지 않는다. 마지막 번호가 0005 가 아니면(다른 에픽이 먼저 0006 을 머지했으면) 그 다음 번호를 쓰고 PR 본문에 적는다. `sqliteD1()` 이 이 파일까지 적용하고 `sqliteD1UpTo(5)` 가 적용하지 않는지 확인한다.
  - Source 대응 기록: `context/TASK-0a.md` 2절의 "TASK-0a 가 확인" 항목과 3절 표의 행을 원격 epic root 에서 다시 읽어 PR 본문 대응표에 적는다. 적을 것: 결과 계산·문장 고르기에서 `ResultReading` 칸과 출처 자리(`system`·`verdict`·`slot`)를 꺼낼 곳, 올해·이달 운세 문장 목록 길이의 최소값, 32개 유형 성격 설명 특징 문장 수의 최소값과 특징 문장이 시각을 읽지 않는지, `system`·`verdict` 값과 `ITEM_KEY_PATTERN` 대응표, 소유 쿠키를 주는 곳 전부와 헤더 문자열로 서명을 검증할 길, 결과 행을 지우는 길 전부(`deleteReading`·`purgeExpired`·운영 절차), 결과 표·만든 시각 칸·결과 저장 메서드, 지금 본문 구획 순서·제목·빈 구획, 머리·페이지 끝 요소, 지금 `loading.tsx` 꼴, 켠 로캘과 개인정보처리방침이 있는 약관 판 목록·`PRIVACY_SLUG` 값·판마다 수집 항목/보관·파기 조항 자리와 번호 꼴·개정일과 「이전 판」 더하는 방식, 결과 문장 사전 파일 자리(한국어·영어), 기존 결과 시험의 고정 날짜, `docs/conventions.md` 7절 규칙 목록 꼴, `purchases.amount` 단위·`currency` 칸·결과를 지울 때 구매 행을 지우는지, luck-deep 가격 상수 이름과 값, 기존 `Clock` 꼴, Source ADR-0003·0005 와 ADR-0016 이 어긋나는 문장.
- 명시적 제외 (non-goals): 결과 페이지·`loading.tsx`·약관 라우트·`actions.ts`·`apps/web/lib/db/**`·`apps/web/lib/ownership.ts`·`packages/**` 의 동작 변경(구현 task 몫). 문구 상수 값과 `apps/web/i18n/**` 문구 키 더하기. 테스트 파일(TASK-0b·0d). CI·`ultra.config.json`·`package.json` 의존성. 운영 D1 에 이관 적용(ADR-0020 2절 배포 순서 1, 사람). Product 저장소 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 에서 green 인 앞 에픽 인수 TC 전부, `corepack pnpm build`, 결과 페이지·약관 페이지의 지금 렌더, 이관 0001~0005 적용 결과.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 시그니처를 그대로 둘 수 없으면(예: 헤더 문자열로 소유 쿠키를 검증할 수 없음) 이 task 를 blocked 로 두고 S4a 가 해당 ADR 로 돌린다. 대응표에서 이달 운세 문장이 없거나 올해·이달 합이 3 미만이거나 특징 문장이 3 미만인 유형이 나오면 그 결과를 PR 본문 첫머리에 적고 머지 전에 사람에게 알린다(INDEX N절 상류 확인 요청 1). 스텁 머지는 막지 않는다.

## 4. 검증 기준

- [ ] V1 [static]: `context/TASK-0a.md` 2절 6절 원문의 export 마다 `rg -n "export (async )?(function|const|interface|type) <이름>" apps/web` 결과가 정확히 한 줄이고, 그 목록과 6절 원문 대조표(파일·이름·종류·값이 정해진 상수의 값)가 PR 본문에 있다. 빠진 export 가 0개다.
- [ ] V2 [static]: `apps/web/migrations/0006_result_reactions.sql`(또는 V 본문에 적은 다음 번호)의 SQL 이 ADR-0020 6절 두 문장과 글자가 같다. 새 비인수 단위 테스트가 `sqliteD1()` 에서 `pragma table_info(result_reactions)` 칸 넷과 `pragma index_list(result_reactions)` 의 `result_reactions_reacted_idx` 를, `sqliteD1UpTo(5)` 에서 `result_reactions` 가 없음을 확인하고 통과한다.
- [ ] V3 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V4 [integration]: 새 비인수 단위 테스트가 `resultPageElement('ko', <기존 시험 결과 id>)` 를 `react-dom/server` 로 렌더한 HTML 과 지금 결과 페이지 기본 export 를 같은 인자로 직접 렌더한 HTML 이 같고, `privacyPageElement('ko')` 가 지금 개인정보처리방침 페이지 HTML 과 같음을 확인하고 통과한다. 결과 페이지·약관 라우트 파일의 diff 가 0줄이다.
- [ ] V5 [static]: PR 본문 대응표에 2절 Source 대응 기록의 항목마다 정한 값·근거 파일과 행·검색 명령과 출력이 있다. 올해·이달 운세 문장 목록 길이의 최소값, 특징 문장 수의 최소값, 켠 로캘 목록, 개인정보처리방침 판 목록은 숫자·목록으로 적는다. `context/TASK-0a.md` 3절 표와 다르게 정한 행은 이유를 적는다.
- [ ] V6 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 2절 대상 경로·새 단위 테스트·이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0a.md` 밖의 경로를 담지 않는다. `test/acceptance/**`·`integration_test/acceptance/**`·`.github/**` 가 목록에 없고 세션이 Product 저장소에 쓴 파일이 0개다.

## N. Notes

- 스텁 기본값은 TASK-0b 의 TC 가 assertion 으로 실패하게 하는 값이다. 예: `pickFortuneSummary` 의 `{ lines: [], short: false }` 는 TC-002 의 "줄 수 3" 에서, 빈 fragment 인 `ResultBody` 는 TC-001 의 `01.result_body` 찾기에서, `listReactionRows` 의 `[]` 는 TC-012 의 "1건" 에서 실패한다. `resultPageElement` 는 지금 페이지를 그리므로 `01.*` Key 가 없어 결과 페이지 TC 가 실패한다.
- 이관을 이 task 에 두는 까닭: TC-012·018·019·020·022 가 `sqliteD1()` 에서 표가 있어야 SQL 오류 대신 assertion 으로 실패한다. 표 추가만 하는 이관이라 옛 코드와 함께 선다(ADR-0020 2절).
- `Store.deleteReading` 은 ADR-0017 이 `deleteResult` 로 가정한 메서드다. 이름·반환 꼴(`Promise<boolean>`)은 기존 그대로 두고 대응표에 적는다(ADR-0017 6절 "TASK-0a 가 실제 이름으로 고친다"). 테스트 계획 TC-018·019 의 `deleteResult` 는 이 이름을 쓴다.
- S4a 계획 세션이 본 Source 값은 `context/TASK-0a.md` 3절이다. 이달 운세 문장 검색이 0건이었고 로캘이 아홉 개, `GLOBAL.en` 판이 없다.
