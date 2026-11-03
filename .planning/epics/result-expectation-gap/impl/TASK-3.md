<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-02
status: active
epic-key: result-expectation-gap
task-id: TASK-3
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-3.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 접힌 구획 목록과 불러오는 중 표시를 클라이언트 컴포넌트로 짓고 결과 화면 새 문구를 문구 파일에 둔다

## 판정 요약

- 만드는 것: (1) 결과 화면 새 문구 3개를 `result-layout.json`(ko·en)에 두고 TASK-0a 스텁 `messages.ts` 가 읽게 한다. (2) `FoldedSectionList` 를 채운다. 구획마다 제목 버튼(48px 이상, 오른쪽 장식 화살표)과 `hidden` 본문이고 펼침은 `useState` 뿐이다. (3) `ResultLoadingIndicator` 를 채우고 `loading.tsx` 를 이것 하나만 그리게 바꾼다. 결과 페이지(`page.tsx`)에는 끼우지 않는다(TASK-5).
- 지금 판정할 것:
  1. 문구 파일을 `ui.json` 대신 새 `apps/web/i18n/result-layout.json`({ko, en})으로 둔다. `ui.json` 에 키를 더하면 `UiMessages` 타입 때문에 로캘 파일 9개를 함께 고쳐야 한다. task 2절이 "`ui.json` 이나 TASK-0a 대응표가 정한 파일"이라 허용한 범위다. 선례는 `open-step.json`.
  2. ko·en 밖 로캘은 값을 두지 않고 한국어로 돌린다(`getOpenStepMessages` 와 같은 대체 규칙). ADR-0016 2절 "한쪽 값으로 대신 채우지 않는다"는 ko·en 사이 규칙으로 읽었다.
  3. 구획 제목은 `h3` 등 제목 요소로 감싸지 않고 `button` 만 둔다. brief 5.2 가 요소를 `button`·`div` 로만 적었다.
  4. 지금 `loading.tsx` 는 `LoadingScreen`(전체 화면 덮개)이다. brief 5.1 `loading`(role=status 글 + 회색 자리표시 셋)과 모양이 달라 교체한다. `LoadingScreen` 본체는 고치지 않는다.
  5. V3 화면 확인은 task N절(2026-11-02) 결정대로 나눈다. 이 task 는 `ui_lint.py` 와 `loading.tsx` 경로 실화면(`web_shot.py`)만 한다. 접힘 목록 실화면(375·1280·키보드·동작 줄이기)은 페이지에 끼우는 TASK-5 PR 로 넘기고 여기서는 클래스로 정적 확인만 한다.
  6. 브랜드 토큰에 전역 포커스 표시가 없다. 포커스 표시는 각 버튼 클래스(`focus-visible:outline`)로 둔다.
  7. (r3 새 판정) epic root 에 global-launch 가 머지되며 `loading.tsx` 가 `LoadingScreen` 에 Key `ux.global_launch.02.page_loading` 을 달게 됐다. V2 가 `loading.tsx` import 를 `ResultLoadingIndicator` 하나로 묶는다. 그래서 그 Key 를 `ResultLoadingIndicator` 의 `role="status"` 요소로 옮겨 단다. global-launch brief 가 Key 를 "진행 표시와 문구를 role=status 로 알리는 요소"에 두었으므로 뜻이 같다. 이 Key 를 렌더로 보는 global-launch 인수 단언은 없다(`keys.ts` 는 이름 대응만 견준다).
- 남은 위험: (a) 접힘 목록 실화면 확인은 TASK-5 몫. (b) 접힌 본문 안 `section_sentence` Key 는 TASK-5 몫. (c) 오프라인에서 접힌 본문이 이미 담겨 있다는 가정은 TASK-5 가 본문을 `body` 로 넘길 때 성립한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 켠 로캘이 ko·en 밖에 있을 때 `resultLayout` 값을 어떻게 둘지(INDEX N절 상류 확인 요청 2 미답) | 상류(Product) 답 | 답 전에는 ko·en 값만 두고 나머지는 한국어로 돌린다. PR 본문에 적는다 |

## 1. 가정·전제

- A1: 인수 테스트 TC-004·005·023 과 `expectLayoutMessages` 가 구현 계약이다. 고치지 않는다. 제목 버튼의 접근 이름은 `title` 과 정확히 같고 화살표는 `aria-hidden` 이다.
- A2: "보이지 않음"의 기준은 본문 요소 또는 조상의 `hidden` 속성이다. 본문은 접혀도 DOM 에 남는다.
- A3: 접힘 컴포넌트 안에서 `fetch`·`XMLHttpRequest`·`sendBeacon`·`useRouter` 를 쓰지 않는다.
- A4: 구획별 펼침 상태는 `useState<ReadonlySet<string>>` 하나다. 처음은 전부 접힘이고 저장·복원하지 않는다. 구획 `id` 는 목록 안에서 유일하다고 가정한다.
- A5: `aria-controls` 대상 id 는 `useId()` 접두어 + 구획 id 다.
- A6: 불러오는 중 표시는 `useParams()` 의 `locale` 이 문자열이고 사전에 있는 키일 때만 그 값을 쓰고 아니면 한국어다. `useParams()` 가 null 이어도 던지지 않는다.
- A7: 새 화면이 아니라 기존 라우트의 `loading.tsx` 와 화면 안 요소이므로 컨테이너 대안은 해당 없다.
- A8: Next 16 에서 `useParams` 는 Client Component 훅이고 `loading.tsx` 는 params 를 받지 않는다.
- A9: 사용자 노출 문구는 UX 명세 표의 값 그대로다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/result-layout.json` | 신규 | ko·en 문구 3개 | read |
| `apps/web/components/result-layout/messages.ts` | 수정 | 스텁을 사전 읽기로 채움, `useParams` 값 좁히기 도우미 | read |
| `apps/web/components/result-layout/FoldedSectionList.tsx` | 수정 | 스텁을 접힘 목록으로 채움 | read |
| `apps/web/components/result-layout/ResultLoadingIndicator.tsx` | 수정 | 스텁을 진행 표시 + 회색 자리표시로 채움. global-launch `02.page_loading` Key 를 role=status 요소에 담 | read |
| `apps/web/app/[locale]/result/[id]/loading.tsx` | 수정 | `<ResultLoadingIndicator />` 만 그림 | read |
| `apps/web/components/result-layout/__tests__/messages.test.ts` | 신규 | ko·en 값과 대체 규칙 | read |
| `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` | 신규 | `aria-controls`↔본문 id, 초점 | read |
| `apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx` | 신규 | 문구 출처, global-launch Key 유지 | read |

**손대지 말 것**: 결과 페이지 지금 렌더(`page.tsx` 등 TASK-4·5 몫), 다른 페이지가 쓰는 `ui.json` 키, `LoadingScreen` 본체, 인수 테스트 파일 전부.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 결과 화면 새 문구를 ko·en 사전에 두고 getter 가 읽게 한다 | `result-layout.json`, `messages.ts`, `__tests__/messages.test.ts` | unit `messages.test.ts` |
| 2 | 접힌 구획 목록이 구획별로 펼치고 접힌다 | `FoldedSectionList.tsx`, `__tests__/FoldedSectionList.test.tsx` | widget + 인수 TC-004·005 |
| 3 | 불러오는 중 표시를 짓고 loading.tsx 를 그것 하나로 바꾼다 | `ResultLoadingIndicator.tsx`, `loading.tsx`, `__tests__/ResultLoadingIndicator.test.tsx` | widget + 인수 TC-023 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3 | widget | `corepack pnpm test test/acceptance integration_test/acceptance -t "TC-result-expectation-gap-00[45]\|TC-result-expectation-gap-023"` 에서 TC-004·005·023 통과. 추가 단위·위젯 테스트 3파일 | TC-004·005·023 통과 |
| V2 | 2, 3 | static | `FoldedSectionList.tsx` 에 `fetch(`·`useRouter`·`router.`·`use server` 0줄, `loading.tsx` import 한 줄 | 같음 |
| V3 | 2, 3 | static | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 파일 위반 0. `web_shot.py --out .shots/TASK-3 /ko/result/<아이디>` 로 375·1280·다크. 접힘 목록 실화면은 TASK-5 PR | 가로 넘침 없음, 포커스 표시 클래스 |
| V4 | 3 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` | 다섯 게이트 green |

## 5. 리스크·트레이드오프

- 리스크 1 (로캘): ko·en 밖 로캘이 켜지면 한국어 문구가 나간다. 미결 표에 올림.
- 리스크 2 (번들): `messages.ts` 는 `result-layout.json` 만 import 해 9개 로캘 사전이 클라이언트 번들로 가지 않게 한다. `ResultLoadingIndicator` 가 더한 `global-launch/ux-key` 는 `PremiumProduct` 를 타입으로만 가져와 서버 코드가 번들에 끌려오지 않는다(빌드 green).
- 리스크 3 (`loading.tsx` 교체): 공유 링크 첫 진입 때 전체 화면 덮개 대신 인라인 자리표시가 나온다. brief 5.1 이 요구하는 모양이다.
- 리스크 4 (접근성): 구획 제목에 제목 요소가 없다(판정 3번).
- 리스크 5 (하이드레이션): `useId` 를 쓰고 `Math.random`·`Date` 를 쓰지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(batch 1) 충족 · unit `apps/web/components/result-layout/__tests__/messages.test.ts` (래퍼 GATE_VERIFY_RESULT=green checks=5) | skip: 시그니처 불변, 몸체만 채움. 새 export `getResultLayoutMessagesForParam` 호출처는 `ResultLoadingIndicator` 하나 | 미실행 — 셸이 래퍼·테스트 명령만 허용 | 테스트: apps/web/components/result-layout/__tests__/messages.test.ts ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 5·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개 (ko·en 값, ja 대체, toString 키, undefined·배열)<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1(batch 2) 충족 · widget `__tests__/FoldedSectionList.test.tsx` 래퍼 green, 인수 TC-004·005 통과<br>V2 충족 · 금지 패턴 0줄(파일 읽기로 확인)<br>V3 충족(정적) · `ui_lint.py` 이 파일 위반 0, `min-h-12`·`focus-visible:outline-2`·`motion-reduce:transition-none`·`min-w-0 break-words` 클래스 확인. 실화면은 TASK-5 | skip: props 불변, 몸체만 채움 | 미실행 — 셸이 래퍼·테스트 명령만 허용 | 테스트: apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx ← V1 — 케이스 2개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개 (aria-controls 연결, 누른 뒤 초점)<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(batch 3) 충족 · widget `__tests__/ResultLoadingIndicator.test.tsx` 래퍼 green, 인수 TC-023 통과<br>V2 충족 · `loading.tsx` import 한 줄<br>V3 충족 · `ui_lint.py` 이 파일 위반 0, `web_shot.py /ko/result/nonexistent-id` 375·1280·375 다크 모두 scrollWidth = 폭, scrollY 0, console 0 (불러오는 중 표시가 지나가 404 화면이 찍힘)<br>V4 충족 · 래퍼 GATE_VERIFY_RESULT=green checks=5 | skip: `loading.tsx` 기본 export 인자 없음 유지 | 미실행 — 셸이 래퍼·테스트 명령만 허용 | 테스트: apps/web/components/result-layout/__tests__/ResultLoadingIndicator.test.tsx ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 3·화면 동작 1<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개 (messages 우선, en, useParams null, 낯선 로캘, global-launch Key 유지)<br>모킹: next/navigation useParams 1개 ← V1 (상한 이내)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 착수 지점: 8a2890c (첫 시도, PR #275). 두 번째: ad75ffb (PR #281). 세 번째: 036b025 (epic root, `bad3fa8` 이후).
- 세 번째로 자른 사정: PR #281 은 V3 의 `ui_lint.py` 와 화면 확인이 미실행이라 독립 검토에서 막혔다. 그 사이 epic root 가 TASK-1·2·4·8·11 과 main(global-launch)을 들였다. 무인 셸이 rebase·merge·cherry-pick·checkout 을 막아 epic root 에서 `feat/result-expectation-gap-TASK-3-r3` 를 새로 자르고 #281 의 파일 9개를 옮겼다. 겹친 파일은 `loading.tsx` 하나이고 판정 7번으로 풀었다.
- `section_sentence` Key 는 TASK-5 가 본문을 만들 때 단다.
