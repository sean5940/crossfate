<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-12
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
related:
  - .planning/epics/epic-20261104/tasks/TASK-4.md
supersedes: null
superseded-by: null
---

# Impl: TASK-12 TASK-4 을 막은 앞 에픽 인수 시험 65건을 테스트 계획대로 고친다(시험 수정)

## 판정 요약

- 만드는 것: TASK-4 가 의도해 바꾼 한국어 화면 문장(해요체·운영자 검토 83건 판)을 옛 글자로 단언하던 앞 에픽 인수 시험의 기대값만 고친다. 문장 기대값은 계획 원문대로 운영 상수 import 로 바꾸고 렌더 골든은 TASK-4 가지 위에서 다시 뽑는다. 시험이 보는 AC 의 뜻(무엇이 있는가·없는가·같은가)은 그대로다.
- 지금 판정할 것:
  1. epic-20261102 법 고지 골든 넷(`legal-pages.{ko,en}.json`·`privacy-page.{ko,en}.json`)은 다시 뽑지 않고 본문 첫머리 홈 링크 글자(`CROSSFATE` → 로캘 브랜드)만 손으로 바꿨다. 이 골든은 epic-20261102 이전 원천 커밋(`4acae5c3`)에서만 뽑게 막혀 있고(`golden-write.ts` 의 `assertAtSourceCommit`) 그 커밋 판에는 링크가 `CROSSFATE` 다. 같은 파일의 앞선 손 수정(global-launch·result-expectation-gap 병합)과 같은 꼴로 `extracted_by` 끝에 고친 사실을 적었다.
  2. 운영 상수 import 로 바꾼 칸은 머리 견주기가 자기 자신과 견주는 꼴이 된다. 계획 원문(아래 6.1 의 근거 1)이 이 꼴을 요구하고 TASK-0q 가 같은 파일들에서 이미 같은 꼴로 고쳤다. 연도가 든 제목은 그해 숫자가 들어 있는지 따로 단언을 더해 TC-021·024 의 「그해 값」 뜻을 지켰다.
- 남은 위험: 인수 경로는 typecheck·lint 밖이라 import 이름 오타는 시험 실행으로만 잡힌다(전체 인수 시험을 돌려 확인함). 남은 인수 시험 실패 84건은 모두 이 에픽 다른 task 몫 TC 다(6.2).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 새 화면·뷰가 없는 시험 수정 task 라 컨테이너 대안과 근본 원인 표는 해당 없음이다.
- 고칠 시험 목록은 task 2절과 TASK-4 구현 문서 6.1 의 65건이다. 이 worktree 에서 인수 시험 전체를 다시 돌려 같은 65건을 얻었다(6.2).
- 구현 코드는 고치지 않는다. 운영 상수는 내보낸 이름만 확인해 import 했다.

## 2. 영향 파일

| 파일 | 바꾼 것 |
|---|---|
| `integration_test/acceptance/result-expectation-gap/support/copy.ts` | `REACTION_KO.errorOffline` 을 `REACTION_MESSAGES_KO.errorOffline` 으로 |
| `integration_test/acceptance/e2-e3-54-23/support/copy.ts` | 반응 `errorOffline` 을 `REACTION_MESSAGES_KO.errorOffline` 으로 |
| `integration_test/acceptance/epic-20261102/support/copy.ts` | 궁합 시작 표시 `birthTitle`·`slotHeading` 을 `START_INTENT_MESSAGES.ko.match` 로 |
| `test/acceptance/fortune-calendar/support/group-canonical.ts` | 그룹 자리·들어오기·그룹 페이지 제목 셋을 운영 상수로 |
| `test/acceptance/fortune-calendar/group-create-area.test.tsx` | 자체 정본의 그룹 자리 제목을 `GROUP_AREA_MESSAGES_KO.title` 로 |
| `integration_test/acceptance/fortune-calendar/group-peer-cards.test.ts` | 나 표시 정본과 렌더 기대값을 `GROUP_PAGE_MESSAGES_KO.selfLabel(2)` 로 |
| `integration_test/acceptance/fortune-calendar/{year-fortune-line,luck-deep-kept,next-change-notice}.test.ts` | 올해 영역 제목 정본·렌더 기대값을 `YEAR_AREA_MESSAGES_KO.title(연도)` 로, 연도 포함 단언 더함 |
| `integration_test/acceptance/fortune-calendar/support/b08-week-deep.ts` | `pastHeading` 정본을 `periodDeepMessagesKo` 값으로 |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 다시 뽑음(A15·A16 세 조각) |
| `test/acceptance/fortune-calendar/__golden__/*.html` 아홉과 `README.md` | `-u` 로 다시 뽑음, README 에 기록 한 줄 |
| `test/acceptance/seo-geo-aeo/__golden__/` 본문 글 84 · 비공개 HTML 3 | `-u` 로 다시 뽑음 |
| `test/acceptance/epic-20261102/__golden__/{legal-pages,privacy-page}.{ko,en}.json` | 첫머리 홈 링크 글자만 손으로 바꾸고 `extracted_by` 에 적음 |

## 3. Commit 로드맵

- 커밋 하나: 위 파일과 이 문서. 시험 기대값과 골든은 같은 원인(TASK-4 의 문장 바꾸기)이라 나누지 않는다.

## 4. 검증 매핑

| V | 확인 방법 | 결과 자리 |
|---|---|---|
| V1 | 바꾼 줄마다 계획 원문 줄을 6.1 표에 적는다 | 6.1 |
| V2 | 게이트 래퍼와 인수 시험 전체 실행 | 6.2 |
| V3 | `git diff --name-only origin/feat/epic-20261104-TASK-4` 가 2절 목록과 이 문서뿐 | 6.3 |

## 5. 리스크·트레이드오프

- 운영 상수를 import 하면 그 칸의 글자 대조가 자기 대조가 된다. 계획이 정한 꼴이고 화면 문장 자체는 TC-030(해요체)·TC-031(83건)이 따로 본다.
- 골든 다시 뽑기가 문장 밖(마크업·class) 차이까지 삼키지 않았는지 word-diff 로 바뀐 조각을 모두 뽑아 봤다. class 가 든 조각은 0개였고 바뀐 조각은 모두 한국어 문장이다(6.1 의 골든 줄).

## 6. 자가검증 기록

### 6.1 바꾼 줄과 따른 계획 원문 (V1)

계획 원문 근거:
- 근거 1 — `context/TASK-4.md` 2절 ADR-0029 2.9 「다른 에픽 시험 맞추기(REQ-epic-20261104-031)」: 「epic-20261102·result-expectation-gap·fortune-calendar·open-to-unlock·e2-e3-54-23 인수 시험과 smoke 문자열 가운데 이 에픽이 바꾼 문장·순서·결제 진입 Key 를 글자 그대로 단언하는 줄만 새 값으로 고친다. 그 시험이 보는 AC 의 뜻(무엇이 있는가·없는가·같은가)은 바꾸지 않는다. 문장 기대값은 문자열을 시험에 다시 적지 않고 운영 상수(…·문구 사전)를 import 해 쓴다. … 결제 진입 골든(…)은 결제 화면에서 다시 뽑는다.」
- 근거 2 — `context/TASK-4.md` 3절 운영자 검토 원문 행(아래 표의 행 번호), 3절 「같이 고쳐야 할 테스트·명세 목록」.
- 근거 3 — `brief.md` 5.9 UX-epic-20261104-09 그룹 「보이는 문구」: 「그룹 화면 문장 | 지금 문장을 해요체·83건 판으로 고친 것」.
- 근거 4 — `tasks/TASK-4.md` 1절 「홈·생년월일·결과·궁합·초대·그룹·유형 해설·바닥글·오류 문장이 해요체로 끝나고 운영자 검토 83건의 지적 문장이 고친 문장으로 보인다」와 2절 영문 대문자 라벨 줄(H4).

| 파일:줄 | 옛 기대값 | 새 기대값 | 따른 원문 |
|---|---|---|---|
| `I0/result-expectation-gap/support/copy.ts` 45 | 「…처리하지 못했어요…」 | `REACTION_MESSAGES_KO.errorOffline` | 근거 1, 3절 E8 「처리하지 못했어요 → 저장하지 못했어요」 |
| `I0/e2-e3-54-23/support/copy.ts` 83 | 같음 | 같음 | 근거 1, 3절 E8 |
| `I0/epic-20261102/support/copy.ts` 60·62 | 「궁합을 시작해요」·「여기서 궁합을 시작해요」 | `START_INTENT_MESSAGES.ko.match.{birthTitle,slotHeading}` | 근거 1, 3절 G6(궁합 입구 이름 「궁합 시작해요(start-intent)」 행) |
| `W0/fortune-calendar/support/group-canonical.ts` 18·34·48 | 「직장 동료와 궁합 보기」·「직장 그룹 궁합 초대」·「우리 직장 그룹」 | `GROUP_AREA_MESSAGES_KO.title`·`JOIN_MESSAGES_KO.title`·`GROUP_PAGE_MESSAGES_KO.title` | 근거 1·3, 3절 G9(grp:28·78·140 → 대상 하나 「동료」) |
| `W0/fortune-calendar/group-create-area.test.tsx` 43 | 「직장 동료와 궁합 보기」 | `GROUP_AREA_MESSAGES_KO.title` | 같음 |
| `I0/fortune-calendar/group-peer-cards.test.ts` 91·103 | 「나: 동료 2」 | `GROUP_PAGE_MESSAGES_KO.selfLabel(2)` | 근거 1·3, 3절 E7(「나: 동료 3 → 나 (동료 3)」) |
| `I0/fortune-calendar/year-fortune-line.test.ts` 87·108·109 | 「2026년 올해 운세」·「2027년 올해 운세」 | `YEAR_AREA_MESSAGES_KO.title(연도)` + 그해 연도 포함 단언 | 근거 1, 3절 E6(「{year}년 올해 운세 → {year}년 운세」) |
| `I0/fortune-calendar/luck-deep-kept.test.ts` 105·122 | 「2027년 올해 운세」 | `YEAR_AREA_MESSAGES_KO.title(2027)` + 연도 단언 | 같음 |
| `I0/fortune-calendar/next-change-notice.test.ts` 69 | 「2026년 올해 운세」 | `YEAR_AREA_MESSAGES_KO.title(2026)` | 같음 |
| `I0/fortune-calendar/support/b08-week-deep.ts` 84 | 「지난 주 상세」 | `periodDeepMessagesKo(…).pastHeading` | 근거 1, 3절 E4(「상세 → 자세한 풀이」)·E5 |
| 골든 `W0/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html` | 「보신 것」, 「수단이 연결되지 않았습니다」, 「열어 드립니다」 | 「본 것」, 「수단을 연결하지 않았어요」, 「열어 드려요」 | 근거 1, 3절 A15·A16 |
| 골든 `W0/fortune-calendar/__golden__/` 아홉 | 결과 본문·출생 시각 안내·구획 제목의 옛 ko 문장 | TASK-4 판 렌더 | 근거 1·4, 3절 B1·B4·B5·B7·B8·C6·D9·E1·E9·E10·G3·G4·G8 |
| 골든 `W0/seo-geo-aeo/__golden__/` 87 | 유형·체계·비교 해설과 비공개 페이지의 옛 ko 문장, 홈 링크 `CROSSFATE` | TASK-4 판 렌더 | 근거 1·4, 3절 A5·A6·A11~A16·B·C6·C8·D8·D9·E1·G1·G2·G8·H4 |
| 골든 `W0/epic-20261102/__golden__/{legal-pages,privacy-page}.{ko,en}.json` 첫머리 | `CROSSFATE` | `교차운세`(ko)·`Crossfate`(en) | 근거 4, 3절 H4(「`legal/[slug]/page.tsx:135` CROSSFATE(홈 링크) → 로캘별 `ui.meta.brand`」) |

(`I0` = `integration_test/acceptance`, `W0` = `test/acceptance`.)

골든 차이 확인: `git diff --word-diff` 로 바뀐 조각(`[-…-]{+…+}`)을 모두 뽑아 봤다. result-expectation-gap 3조각, fortune-calendar 19종, seo-geo-aeo 약 120종이고 `class=` 가 든 조각은 0개다. 바뀐 조각은 모두 위 근거의 한국어 문장과 홈 링크 브랜드 글자다.

뜻을 바꾸지 않은 근거: 고친 줄은 모두 문장 글자 대조의 기대값이다. 요소 수·순서·숨김·누출·결제 요청·저장소 행 단언은 손대지 않았다. TASK-0q 구현 문서 N절 3 의 「CR 대기」 줄(법 고지 제한 사실·동의 칸, page-order TC-001·003, page-paid-slot TC-007)과 「구현 뒤 고침」 Key 줄도 손대지 않았다.

### 6.2 실행 결과 (V2)

- 고치기 전 인수 시험 전체: `corepack pnpm test test/acceptance integration_test/acceptance --reporter=json --outputFile=<저장소 밖>` → `numTotalTests 1143, numPassedTests 994, numFailedTests 149`. 이 에픽 밖 TC 실패가 65건(fortune-calendar 34·result-expectation-gap 17·epic-20261102 11·seo-geo-aeo 2·e2-e3-54-23 1)으로 TASK-4 구현 문서 6.1 과 같다.
- 묶음별 확인(고친 뒤): result-expectation-gap 23파일 62/62, epic-20261102·e2-e3-54-23 40파일 216/216, seo-geo-aeo 22파일 117/117, fortune-calendar 95파일 222/222 통과.
- 골든 다시 뽑기 명령: fortune-calendar `corepack pnpm exec vitest run test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx -u`(9 updated), seo-geo-aeo `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo -u`(87 updated), result-expectation-gap 은 다시 뽑는 장치가 없어 `paid-slot-golden.test.ts` 와 같은 렌더·`normalizeSlotHtml` 를 쓰는 임시 탐침 시험으로 사지 않음 ko 한 파일만 썼다(머리 주석에 한 줄 더함). 탐침은 커밋하지 않고 지웠다.
- 고친 뒤 인수 시험 전체: 같은 명령 → `numTotalTests 1143, numPassedTests 1059, numFailedTests 84`. 남은 84건은 모두 TC-epic-20261104-* 이고 앞 에픽 TC 실패는 0건이다(JSON 리포트에서 `TC-(fortune-calendar|result-expectation-gap|e2-e3-54-23|epic-20261102|seo-geo-aeo|open-to-unlock|global-launch)` 실패 0건). TASK-4 구현 문서 6.1 의 base 실패 84건과 건수가 같다.
- 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4` → `GATE_VERIFY_RESULT=green checks=5`(install·단위 시험·typecheck·lint·build).

### 6.3 변경 범위 (V3)

- `git diff --name-only origin/feat/epic-20261104-TASK-4` 의 경로는 task 2절 목록(`group-canonical.ts`·`group-create-area.test.tsx`·`integration_test/acceptance/fortune-calendar`·`test/acceptance/fortune-calendar/__golden__`·`integration_test/acceptance/result-expectation-gap`·`test/acceptance/result-expectation-gap/__golden__`·`e2-e3-54-23/support/copy.ts`·`epic-20261102/support/copy.ts`·`test/acceptance/epic-20261102/__golden__`·`test/acceptance/seo-geo-aeo/__golden__`)과 이 문서뿐이다.

## N. Notes

- 리뷰어 참고: seo-geo-aeo 유형 해설 골든에서 구획 제목 「타고난 성격」이 「성격 설명」으로 바뀌었다. TASK-4 가 고른 이름이고(검토 G2 는 이름을 하나로 맞추라는 행이다) 이 task 는 그 렌더를 받아 적었을 뿐이다.
