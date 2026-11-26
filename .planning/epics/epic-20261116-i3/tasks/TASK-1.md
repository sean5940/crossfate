<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-21
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i3
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261116-i3-002, REQ-epic-20261116-i3-005, REQ-epic-20261116-i3-006, UX-epic-20261116-i3-02, UX-epic-20261116-i3-03]
tested-by: [TC-epic-20261116-i3-004, TC-epic-20261116-i3-007, TC-epic-20261116-i3-008]
decided-by: [ADR-0049, UXDR-0041]
input-docs:
  - .planning/epics/epic-20261116-i3/brief.md
  - .planning/epics/epic-20261116-i3/context/TASK-1.md
  - .planning/epics/epic-20261116-i3/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: `calc_start` 를 입력 화면에서 보내고, 반응 항목 키를 `reactionKeysOfResult` 한 곳에서 내며, 유형 페이지 Key 를 `typePageUxKey` 한 함수로 모으고, 유형 페이지와 나눌 수 없는 대유형 결과가 `typePageSentences` 를 읽게 잇는다

## 1. 목적

이 증분의 코드 변경을 모두 맡는다. 문장 자료(TASK-2·3)와 영향 경로가 겹치지 않는다. 네 가지 일이다(ADR-0049 2.1·2.2·2.3·2.4).

- (가) 출생 정보 입력 화면이 열리면 동의한 방문자에게만 `calc_start` 를 한 번 보낸다.
- (나) 반응 저장 API 와 결과 화면이 항목 키를 언어와 상관없는 한 곳에서 낸다.
- (다) 유형 페이지 화면 Key 를 한 함수가 낸다. 성격·재물운 절 문장 묶음에 앞 증분 Key 두 개를 단다.
- (라) 유형 페이지 성격·재물운 절과 나눌 수 없는 대유형 개인 결과의 대유형 판정 문장이 `typePageSentences` 를 읽는다. TASK-0a 확인 1 이 이 연결이 B 에 없다고 밝혔다. `TYPE_PAGE_FIXES` 가 비어 있는 동안 화면 글은 바뀌지 않는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i3-006(AC-006), REQ-epic-20261116-i3-005(AC-005), REQ-epic-20261116-i3-002 의 Key 한 함수 부분(AC-002). UX-epic-20261116-i3-03(입력 화면 표지 `calc_start_mark`), UX-epic-20261116-i3-02(결과 화면 반응 항목과 유형 페이지 문장 따름). (라) 는 REQ-epic-20261116-i3-001 의 데이터 경로이고 화면 글은 TASK-2·3 이 바꾼다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 분석 쿠키에 동의한 방문자가 출생 정보 입력 화면을 열면 GA4 `calc_start` 가 한 번 나간다. 그 밖에는 나가지 않는다. 결과 화면이 고른 반응 항목 키는 언어와 상관없이 저장된다. 보이는 모양은 그대로다. 글은 `TYPE_PAGE_FIXES` 에 든 위치만 바뀐다(이 task 시점에 비어 있으면 그대로다).

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름·시그니처·B 의 자리는 `context/TASK-1.md` 1·2절이다.
  - (가) `apps/web/lib/analytics/events.ts`(칸은 TASK-0a 가 더했다. 바꾸지 않는다). 새 클라이언트 컴포넌트 `CalcStartTracker`(`apps/web/components/analytics/CalcStartTracker.tsx`, `TrackOnMount.tsx` 옆). 출생 정보 입력 화면(`apps/web/app/[locale]/birth/page.tsx` 나 `apps/web/components/BirthForm.tsx`)에 `<CalcStartTracker />` 하나. 입력란·배치·문구·오류 표시는 바꾸지 않는다.
  - (나) `apps/web/server/result-view/reaction-keys.ts`(TASK-0a 스텁을 실제로). `apps/web/server/reactions/handle-reaction.ts`(84~86행 항목 확인을 `reactionKeysOfResult` 로). `apps/web/server/result-view/assemble.ts`(176행 화면 항목을 `reactionItemsForLocale` 로). `timing-item.ts` 의 `reactionItemKeysOf` 는 `reaction-keys.ts` 만 부르게 둔다.
  - (다) `apps/web/server/type-pages/ux-key.ts`(`typePageUxKey` 실제). 유형 페이지(`apps/web/app/[locale]/type/[slug]/page.tsx`·`apps/web/components/type-pages/`)의 `data-ux-key` 를 모두 이 함수 출력으로 바꾼다. 성격 절·재물운 절 문장 묶음을 감싸는 요소 둘에 `typePageUxKey('personality_section')`·`('wealth_section')` 을 단다. 두 요소는 한국어·영어 판 모두 페이지마다 정확히 1개이고 절 제목을 담지 않는다. 테두리·바탕·여백을 더하지 않는다.
  - (라) `packages/narrate/src/subtypes/type-page-fixes.ts`: B 에 없는 `applyTypePageSentences`(ADR-0045 6절 이름)를 export 한다. 비공개 `applyFixes` 를 감싸는 꼴이다. 유형 페이지 라우트가 두 절 문장을 `typePageSentences(typeKey, section, locale)` 로 읽는다. 나눌 수 없는 대유형 개인 결과(`apps/web/server/result-view/subtypes.ts` 근처)가 대유형 판정 문장을 `applyTypePageSentences` 로 같은 순번 `typePageSentences` 문장으로 바꾼다. 나눌 수 있는 대유형 결과·궁합·`{ subtypeSentences: false }` 읽기·유료 열람 스냅숏은 거치지 않는다. `type-page-fixes-ko.ts`·`type-page-fixes-en.ts` 는 고치지 않는다(TASK-2·3).
  - 비인수 단위 시험(CIC-0001 에서 돈다):
    - `reaction keys are language independent`: 604명 표본 전수. ko·en·`zz` 읽기에서 `reactionItemsForLocale` 키 집합이 `reactionKeysOfResult` 의 시기 항목 키를 뺀 집합과 같다. 함수 인자 수가 2 이하다.
    - `type page ux keys match registry`: `TYPE_PAGE_UX_ELEMENTS` 마다 `typePageUxKey` 출력이 레지스트리 값 21개(`context/TASK-1.md` 2.4) 안에 있고 그 값이 출력 집합에 모두 있다.
    - `CalcStartTracker` 단위 시험: 동의·거부·고르기 전→허용·StrictMode.
    - `type page reads typePageSentences`: `TYPE_PAGE_FIXES` 칸 하나를 넣은 대역에서 유형 페이지 성격 묶음과 나눌 수 없는 대유형 결과 문장이 그 글로 바뀐다. 대역 없이 B 글과 같다.
  - 렌더 스냅숏: 유형 페이지에 감싸는 요소가 들어 앞 에픽 렌더 스냅숏이 깨지면 Product `pipeline.yaml` `owns.qa.snapshots` 에 드는 스냅숏만 이 PR 에서 다시 뽑는다(ADR-0054). 스냅숏이 아닌 시험 코드가 옛 HTML 을 글자로 단언해 깨지면 고치지 않고 `BLOCK_REASON=needs_test_fix` 로 멈춘다.
- 명시적 제외 (non-goals): `selectReactionItemsFor` 의 규칙. `TYPE_PAGE_FIXES_KO`·`_EN` 문장(TASK-2·3). 한국어 문체 검사 입력 `korean-sentences.ts`(TASK-2). 반응 API 요청·응답 꼴과 저장소. 동의 장치(`consent-client.ts`)와 `trackEvent` 의 줄 세우기. 유형 페이지에서 `calc_start` 를 직접 보내는 일. 입력란 첫 상호작용 시점 전송. 인수 테스트와 앞 에픽 인수 시험(QA 소유). `apps/web/test-support/` 와 기준 파일. `.planning/epics/epic-20261116-i3/acceptance-diff.md`(TASK-3).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 출생 정보 입력 화면의 DOM·문구·Key·제출 흐름(epic-20261104 계열 시험). 결과 화면 반응 항목 개수(3~4)·모양. 반응 저장 응답 코드. `type_page_view`·`result_view`·`trait_feedback` 이벤트. `ANALYTICS_EVENT_PARAMS` 기존 칸. 유형 페이지 `data-ux-key` 값과 두 절 밖 본문·메타. 나눌 수 있는 대유형 결과 문장. `apps/web/server/results/__fixtures__/selection-base.json`.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 스텁·새 기준 파일과 TASK-0d 의 인수 테스트가 epic root 에 있다).
- 외부 자원·결정: ADR-0049 2.1·2.2·2.3·2.4·6절, UXDR-0041, 화면 명세 UX-epic-20261116-i3-01·02·03(사본 `context/TASK-1.md`). TASK-0a 확인 1~4(`impl/TASK-0a.md` 6절). 새 외부 도구가 없다. 측정 ID 는 환경 값 `GA4_MEASUREMENT_ID` 이고 코드에 적지 않는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. `git diff --stat epic/epic-20261116-i3 -- test/acceptance integration_test/acceptance .github packages/narrate/src/subtypes/type-page-fixes-ko.ts packages/narrate/src/subtypes/type-page-fixes-en.ts` 출력이 비어 있다(스냅숏을 다시 뽑았으면 그 경로만 나온다).
- [ ] V2: TC-epic-20261116-i3-008 이 통과한다(`corepack pnpm test test/acceptance/epic-20261116-i3/calc-start.test.tsx`). 동의한 상태에서 입력 화면을 열 때마다 `calc_start` 가 1건이다(StrictMode 에서도 1건, 입력·오류 뒤 늘지 않음). `denied`·`unset` 에서 0건이다. 허용을 나중에 골라도 0건이다. 사용자 정의 매개변수가 0개다. `calc_start_mark` 요소가 정확히 1개이고 `hidden` 이며 글자가 없다.
- [ ] V3: TC-epic-20261116-i3-007 이 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/reaction-keys.test.ts`). 604명 표본 전수에서 세 언어 문맥의 화면 항목 키 집합이 같고 `reactionKeysOfResult` 와 같다. 화면이 고른 키로 보낸 저장이 세 문맥 모두 성공한다. 고르지 않은 키는 모두 400 `unknown_item` 이고 저장 행이 늘지 않는다.
- [ ] V4: TC-epic-20261116-i3-004 가 통과한다(`corepack pnpm test integration_test/acceptance/epic-20261116-i3/type-page-ux-key.test.ts`). 유형 페이지 64장의 `data-ux-key` 값이 `typePageUxKey` 출력 집합의 부분집합이다. `personality_section`·`wealth_section` Key 가 페이지마다 정확히 1개다. `git grep -n "ux.type_intro_pages_32.01\|ux.epic_20261116_i2.02" -- apps/web/app apps/web/components/type-pages apps/web/server/type-pages` 결과가 `apps/web/server/type-pages/ux-key.ts` 와 `__tests__` 안뿐이다.
- [ ] V5: 화면 글이 `TYPE_PAGE_FIXES` 위치 밖에서 바뀌지 않았다. `corepack pnpm test test/acceptance/epic-20261116-i3/regression.test.ts` 에서 TC-002·003 이 통과한다. `corepack pnpm test apps/web/server/results` 가 통과한다. `selection-base.json` 은 epic root 의 `TYPE_PAGE_FIXES_KO`·`_EN` 이 비어 있으면 고치지 않는다. TASK-2·3 이 먼저 머지돼 비어 있지 않으면 다시 뽑고 차이가 `TYPE_PAGE_FIXES` 위치 안뿐임을 PR 본문에 적는다. `corepack pnpm test apps/web/server/result-view apps/web/lib/analytics apps/web/server/type-pages apps/web/components/analytics packages/narrate/src/subtypes` 에서 2절 비인수 단위 시험 넷과 `calc_start params are empty` 가 통과한다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i3/**'` 의 실패 목록이 이 task 를 시작할 때 epic root 에서 같은 명령으로 얻은 실패 목록보다 늘지 않는다(두 목록을 PR 본문에 적는다).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`(입력 화면과 유형 페이지는 모양을 바꾸지 않는다. 표지·감싸는 요소는 글자·모양이 없다)
- 동의 처리: 마운트 때 `getConsent() === 'granted'` 일 때만 `trackEvent('calc_start', {})` 를 한 번 부른다. `TrackOnMount` 와 `trackEvent` 의 줄 세우기를 쓰지 않는다(UXDR-0041·ADR-0049 2.2). ADR-0049 N절 상류 확인 요청 「calc_start 와 나중에 한 동의」 가 (b) 로 답해지면 이 task 를 다시 계획한다.
- `selectReactionItemsFor` 는 B 에서 스텁이 아니다(TASK-0a 확인 2). 규칙을 바꾸지 않는다. 604명 표본에서 ko·en 읽기의 키 목록이 이미 같다(확인 2).
- (라) 의 범위: TASK-0a 확인 7 에서 나눌 수 없는 대유형 결과의 반응 항목이 고칠 위치에 든 수가 0 이다. 반응 항목 글은 바뀌지 않는다.
- task 크기: 네 가지를 한 task 에 묶어 risk 가 높다. 같은 파일(유형 페이지 라우트, 결과 조립)을 함께 고쳐 나누면 deps 사슬이 셋이 된다. batch 는 (가) → (나) → (다)·(라) 순으로 나누고 batch 마다 커밋한다. 세션 안에 못 끝내면 끝난 batch 를 PR 에 적고 이어받게 둔다.
- 남은 위험: 입력 화면 서버 컴포넌트 경계 때문에 `CalcStartTracker` 자리가 `BirthForm.tsx` 안일 수 있다(확인 3). DOM 한 겹(보이지 않는 `span`)만 더한다. 유형 페이지 감싸는 요소가 앞 에픽 HTML 단언 시험을 깨면 위 렌더 스냅숏 규칙을 따른다.
