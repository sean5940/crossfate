<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-03
status: draft
epic-key: result-expectation-gap
task-id: TASK-7
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-7.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-7 개인정보처리방침 지금 판 본문에 결과 반응 기록 항목을 별도 문구 파일에서 끼워 그리고 개정일과 지난 판을 처리한다

## 판정 요약

- 만드는 것: 처리방침 화면에 결과 반응 기록 항목(제목 하나와 문단 셋)을 문구 파일(`result-reaction-privacy.json`)에서 읽어 지금 판 본문의 보관·파기 조항 앞에 끼웁니다. 판마다 끼울 자리는 판별 순번 표로 정합니다. 개정일은 배포 전에 운영자가 넣는 상수(기본 null)로 둡니다. 상수가 채워지면 바꾸기 전 맨 위 판 글을 「이전 판」에 더합니다. 약관 판 JSON 은 건드리지 않습니다.
- 재진입 판(2026-11-03): 첫 시도(PR #278)는 영어 처리방침이 404 라 TC-029 의 en 경우가 red 였습니다. TASK-10 이 TC-029 를 ko·en 둘 다 통과 조건으로 다시 썼고 epic root 에 `GLOBAL.en` 판이 들어왔습니다. 이번 판은 첫 시도의 변경을 epic root 위로 옮기고 두 가지를 더합니다.
  1. 공통 영어 판 `GLOBAL.en` 의 자리를 표에 더했습니다(14조항, 다섯째 보관 조항 앞). 영어 화면은 `editionFor` 가 판을 돌려주지 않으므로(영어 live 판이 없음) 판 이름을 `locale === "en"` 이면 `GLOBAL.en` 으로 고릅니다. `lib/legal.ts` 의 `editionKey` 와 같은 꼴이고 그 함수는 내보내지 않아 같은 판정을 페이지에 둡니다.
  2. epic root 의 페이지가 `legalDocAt` 으로 적용일 전 새 판(KR.ko 처리방침 2026-11-06 판)을 가르게 바뀌었습니다. 개정 처리는 `legalDocAt` 앞에 적용하고 항목은 그 시각에 적용 중인 본문에만 끼웁니다. 새 판 미리 보기 접힘에는 넣지 않습니다. KR.ko 의 11-06 판과 10-23 판은 둘 다 14조항이고 다섯째가 보유 기간 조항이라 어느 쪽이 본문이어도 자리가 같습니다.
- 지금 판정할 것:
  1. 공통 영어 판 처리방침은 이전 판 접힘이 없어 개정일 상수를 넣어도 개정일이 바뀌지 않습니다(task N절 "그 판에 개정일 표시가 없으면 PR 본문에 적는다"). 영어 판 개정일을 어떻게 다룰지는 법무 검토(TASK-9) 때 정합니다.
  2. 개정일 상수에 넣는 날짜는 처리방침 맨 위 판 적용일(지금 2026-11-06)보다 뒤여야 합니다. 시험이 막습니다.
- 남은 위험: KR.ko 와 GLOBAL.en 외 열한 판은 draft 라 화면에서 확인할 수 없습니다. 이 판들의 자리 표는 조항 수 대조 테스트로만 지킵니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 개정일(`PRIVACY_REACTION_REVISED_AT`) 값 | 운영자 | 배포 전에 배포 예정일 KST `YYYY-MM-DD` 를 넣는다(체크리스트 2.3) |
| 공통 영어 판 처리방침 개정일 처리 | 운영자(법무 검토, TASK-9) | 이전 판 접힘이 없는 판의 개정일을 바꿀지 정한다 |

## 1. 가정·전제

- A1: `REACTION_PRIVACY_MESSAGES` 는 ko·en 키만 가집니다. 값이 없는 로캘은 en 값을 돌려줍니다. 지금 처리방침이 열린 판은 한국어 판과 공통 영어 판뿐이라 이 폴백은 화면에 나가지 않습니다.
- A2: 항목은 훅 없는 서버 렌더 컴포넌트이고 기존 처리방침 라우트 본문 안에 끼웁니다.
- A3: 끼울 자리는 제목 글이 아니라 판 이름(`KR.ko`·`GLOBAL.en` 꼴)별 `{ clauseCount, insertBefore }` 표로 정합니다. 값은 첫 시도와 같고 `GLOBAL.en` 14/4 를 더했습니다.
- A4: 판 이름을 모르거나 조항 수가 표와 다르면 본문 끝에 끼웁니다.
- A5: 개정 처리는 `previousLabel` 이 있는 문서(KR.ko 처리방침)만 합니다. 지난 판 제목은 기존 제목과 같은 꼴 `YYYY년 M월 D일부터 적용한 방침` 입니다.
- A6: 판 고르기(`editionFor`)와 약관 판 JSON 은 바꾸지 않습니다(V2).

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/result-reaction-privacy.json` | 신규 | `{ ko, en }` 각 네 칸. TASK-7.md N절 「처리방침 항목 문구」 그대로 | read |
| `apps/web/components/reactions/privacy-messages.ts` | 수정 | 스텁을 JSON import 로 채운다 | read |
| `apps/web/components/reactions/ReactionPrivacyItem.tsx` | 수정 | Key 04 다섯과 기존 조항 클래스 | read |
| `apps/web/components/reactions/privacy-placement.ts` | 신규 | 판별 자리 표(GLOBAL.en 포함), `reactionItemIndex(판 이름, 조항 수)`, 개정일 상수, 개정 함수, 지난 판 제목 함수 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 처리방침이면 개정 적용 뒤 `legalDocAt` 을 거쳐 본문에 항목을 끼우고 뒤 조항 번호를 민다 | read |
| `apps/web/components/reactions/__tests__/*.test.ts` 셋 | 신규 | 컴포넌트·자리 표·페이지 렌더 시험 | read |
| `apps/web/lib/__tests__/legalPageEdition.test.ts` | 수정 | 처리방침 전체 문자열 비교 한 건만 항목과 조항 번호를 걷어 내고 견주게 고침 | read |
| `.planning/epics/result-expectation-gap/deploy-checklist.md` | 수정 | 2.3절 자리·개정일 줄을 실제 상수에 맞춤 | read |

**손대지 말 것**: 약관 판 JSON 열세 판(V2), `lib/legal.ts`, 이용약관·환불 정책 렌더, `open-step-terms.json`, `open-step-legal.json`, `privacy-page-element.ts`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 문구 파일과 반응 기록 항목 컴포넌트 | json, `privacy-messages.ts`, `ReactionPrivacyItem.tsx`, `reaction-privacy-item.test.ts` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` |
| 2 | 자리 표·개정 함수와 처리방침 라우트 배치 | `privacy-placement.ts`, `page.tsx`, `privacy-placement.test.ts`, `reaction-privacy-page.test.ts`, `legalPageEdition.test.ts` | 같은 래퍼 한 줄과 TC-029 |
| 3 | 배포 체크리스트 자리·개정일 줄 | `deploy-checklist.md` | 같은 래퍼 한 줄 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `corepack pnpm test integration_test/acceptance/result-expectation-gap/privacy-item.test.ts` 에서 ko(KR.ko)·en(GLOBAL.en) 둘 다 통과 | TC-029 가 판마다 통과한다 |
| V2 | 1, 2 | static | `git diff --name-only origin/epic/result-expectation-gap...HEAD -- 'apps/web/i18n/legal/*.*.json'` 이 비어 있다 | PR 본문 대조표 |
| V3 | 2 | integration | open-to-unlock 약관 인수 TC(`test/acceptance/open-to-unlock/{terms-page,refund-policy-page,legal-clause-sentence,terms-section}`)와 `legalPageEdition.test.ts` green | 고친 기존 시험 diff 요약 |
| V4 | 1, 2, 3 | static | 게이트 래퍼 green 5 | 없음 |

## 5. 리스크·트레이드오프

- 리스크: 조항 번호 계산이 바뀝니다. 처리방침이 아니면 `reactionAt = -1` 이라 번호식이 `i + 1` 과 같습니다. 이용약관 번호가 1부터 이어지는지 `reaction-privacy-page.test.ts` 가 봅니다.
- 리스크: 자리 표가 판 JSON 조항 수에 묶여 있습니다. 조항 수 대조 테스트(열두 판과 GLOBAL.en)가 먼저 깨지고 화면은 본문 끝에 끼웁니다.
- 리스크: 날짜에 따라 처리방침 본문이 바뀝니다(11-06 판). 페이지 시험은 시각을 고정해 적용일 전·후를 둘 다 봅니다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1(unit 부분) 충족 · 컴포넌트 Key 다섯, 번호 머리, 폴백 / V2 충족 · 판 JSON 무변경 / V4 충족 · gate_verify green 5 | skip: 스텁 채움과 신규 파일뿐 | 안 돌림: 화면에 끼우는 것은 batch 2 | 테스트: apps/web/components/reactions/__tests__/reaction-privacy-item.test.ts ← V1 — 케이스 5개 |
| 2 | V1 충족 · TC-029 ko·en 통과(1/1) / V3 충족 · open-to-unlock 약관 인수 TC 4파일과 이 에픽 인수 시험 27파일 67건 통과, legalPageEdition.test.ts 의 처리방침 전체 문자열 비교 한 건만 고침 / V4 충족 · gate_verify green 5 | skip: LegalPage default export 시그니처 그대로 | 안 돌림: TC-029 가 첫 시도에서 en red 였고 이번에 green 이 된 것이 대조다 | 테스트: apps/web/components/reactions/__tests__/privacy-placement.test.ts ← V1 — 케이스 14개(리뷰 뒤 개정일이 맨 위 판보다 앞인 경우 하나 더함), apps/web/components/reactions/__tests__/reaction-privacy-page.test.ts ← V1, V3 — 케이스 5개, apps/web/lib/__tests__/legalPageEdition.test.ts 「개인정보처리방침 화면은 반응 기록 항목과 조항 번호를 빼면 판 조건이 꺼진 렌더와 문자열 전체가 같다」 ← V3 (기존 시험 고침) |
| 3 | 문서만 · 배포 체크리스트 2.3절 / V4 충족 · gate_verify green 5 | skip: 문서만 | 해당 없음 | 테스트: 미작성. 문서만 바꿈 |

## N. Notes

- 문구 값은 TASK-7.md N절 「처리방침 항목 문구」(출처 Product `UX-result-expectation-gap-04.md` 3절, blob `67571267a2226f7e4b7c94c5771624b63a3c287a`) 그대로입니다.
- `integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts`·`support-ux-registry.test.ts` 두 건은 이 작업트리에서 실패합니다. 둘 다 `.planning/epics/open-to-unlock/brief.md` 원문을 읽는 시험이고 이 task 는 그 파일을 바꾸지 않습니다. epic root 에 원래 있던 실패입니다.
