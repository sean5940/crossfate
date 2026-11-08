<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-08
last-reviewed: 2026-11-08
status: draft
epic-key: e2-e3-54-23
task-id: TASK-18
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-18.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-17.md
  - .planning/epics/e2-e3-54-23/context/TASK-5.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-17.md
  - .planning/epics/e2-e3-54-23/impl/TASK-13.md
supersedes: null
superseded-by: null
---

# Impl: TASK-18 TASK-17 을 막은 앞 에픽 렌더 골든을 시기 덩어리가 든 새 화면으로 다시 뽑는다

## 판정 요약

- 만드는 것: TASK-17 PR 가지(`feat/e2-e3-54-23-TASK-17`, 04aaf79a) 위에서 앞 에픽 골든 HTML 10개를 `vitest -u` 로 다시 뽑는다. 결과 페이지 골든 9개(fortune-calendar 의 `result-r-x.closed.html` 과 ko 밖 로캘 여덟 `<로캘>.result.html`)와 seo-geo-aeo 의 `private-result.ko.html` 하나다. 시험 코드(단언·TC-ID·비교 범위)는 한 줄도 바꾸지 않는다.
- 지금 판정할 것: 없음. 골든마다 차이는 `type_block` 바로 뒤의 `ux.e2_e3_54_23.01.timing_block` 한 덩어리와 그 뒤로 밀린 React `useId` 값(`_R_1a_` → `_R_6i_` 등)뿐이다(3절).
- 남은 위험: 결과 골든은 소유 쿠키 없는 렌더라 뒤 task(진입 링크 `luckDeepEntryShown` 을 채우는 task 등)가 결과 본문 마크업을 더하면 다시 red 가 된다(TASK-12·13 과 같은 위험). 태스크 2절 목록에는 시험 파일 넷만 적혔고 골든 HTML 은 적히지 않았다. V2 「골든은 이 worktree 에서 다시 뽑는다」 가 목적이라 각 시험의 `__golden__` 파일을 그 시험 몫으로 보고 바꿨다(TASK-12·13 과 같은 가정).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 근거 원문(테스트 계획·ADR 사본):
  - `context/TASK-5.md` 38줄 ADR-0027 2.3: 「다른 브라우저 문맥: `reaction_list` 가 없다. `type_block` 바로 다음 형제로 `timing_block`(`section`)이 오고 안에 `timing_text`(`p`)와 진입이 차례로 있다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-5.md` 90줄 ADR-0027 2.7: 「시기 덩어리(`timing_block`)가 유형 다음에 들어와 본문 자식 순서를 통째로 나열해 견주던 기존 단언이 바뀐다. 이것은 칸 추가가 아니라 이 에픽의 동작 변경이라 …」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-5.md` 93줄 계획에서의 읽기: 「앞 에픽 인수 시험(QA 경로)의 통째 비교·픽스처는 엔지니어 PR 이 고칠 수 없어 … (QA)이 먼저 고친다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-17.md` 17줄: 「2.1~2.3·2.7 은 `context/TASK-5.md` 2·5절 발췌와 글자가 같다.」 <!-- style-exempt: 원문 인용 -->
- 원 task 명세 `tasks/TASK-17.md` 56줄이 「앞 에픽 렌더 골든(QA 소유)이 `timing_block`·시기 항목이 생긴 것만으로 red 면 … `needs_test_fix`」 라고 하고 위 계획 원문도 같은 새 동작을 말한다. 계획과 원 task 명세가 어긋나지 않는다.
- 각 골든 시험의 「이 에픽 전 렌더와 같다」 는 단계 닫힘·비한국어 숨김·체계 비교 접힘이 바뀌지 않았다는 뜻이다. 다른 단언은 그대로 두고 통과한다. 골든 글만 새 덩어리를 따른다.
- 구현 코드는 읽지 않았다. 바뀐 요소가 어느 Key 인지는 골든 HTML 의 `data-ux-key` 로만 봤다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | 다시 뽑음 | TC-fortune-calendar-025 골든 | `-u` 실행 |
| `test/acceptance/fortune-calendar/__golden__/{en,ja,zh-hant,zh-hans,th,vi,id,ar}.result.html` | 다시 뽑음 | TC-fortune-calendar-050 골든. TC-fortune-calendar-051 이 같은 파일을 읽기만 한다 | `-u` 실행 |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | 다시 뽑음 | TC-seo-geo-aeo-010 골든 | `-u` 실행 |
| `.planning/epics/e2-e3-54-23/impl/TASK-18.md` | 새로 씀 | 이 문서 | - |

시험 파일 넷(`golden-private.test.ts`·`non-korean-hidden.test.ts`·`golden-closed-phase.test.tsx`·`golden-non-korean.test.tsx`)은 바꾸지 않았다. 궁합 골든(`match-m-fc-x.closed.html`·`<로캘>.match.html`)과 seo 의 궁합·초대 골든은 `-u` 뒤에도 차이가 없었다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞 에픽 결과 골든 10개를 시기 덩어리가 든 화면으로 다시 뽑음 | 2절 골든 10개 + 이 문서 | 대상 시험 넷 래퍼 `--only`, 전체 게이트 래퍼 |

골든 차이(`git diff --word-diff=porcelain --word-diff-regex='<[^>]*>|[^<]+'` 를 파일로 받아 줄 수를 셈):

| 종류 | 줄 수 | 내용 |
|---|---|---|
| 더한 덩어리 | 10(골든마다 1) | `<section data-ux-key="ux.e2_e3_54_23.01.timing_block" class="space-y-2"><p data-ux-key="ux.e2_e3_54_23.01.timing_text" …>…</p></section>` 가 `type_block` 바로 뒤 |
| 지운 줄 | 184 | 모두 `_R_…_` useId 가 든 `aria-controls`·`id` 태그 |
| 더한 줄(덩어리 밖) | 184 | 같은 태그의 새 useId 값 |

- 시기 문장은 ko 골든과 ko 밖 로캘 일곱(ja·zh-hant·zh-hans·th·vi·id·ar)이 「한창때 피는 편이에요. 경험이 쌓인 중반에 흐름이 크게 열려요.」 이고 en 골든이 "You tend to bloom in your prime. Things open up once experience has built up." 이다. 계획 원문은 문장 표를 ko·en 으로만 둔다(`context/TASK-3.md` 17줄 「값은 UX-e2-e3-54-23-01 3절 표(ko·en) 그대로이고 … 다른 지원 로캘이 생기면 같은 표를 채운다」). 같은 ja 골든의 「성격 설명」 접힘 제목도 바꾸기 전부터 한국어라 ko·en 밖 로캘이 ko 글을 쓰는 기존 방식과 같다. 골든은 지금 렌더를 그대로 담았다.
- 다른 브라우저 렌더라 진입 링크(`LuckDeepEntry`)는 이 골든 어디에도 없다. 진입 표시 판정(`luckDeepEntryShown`)은 계획상 다른 task 몫이라(`context/TASK-5.md` 93줄) 이 골든은 진입이 없는 지금 렌더를 담는다.
- 결과 보기 추적 자리(`ResultViewTracker`)는 HTML 에 흔적을 남기지 않는다. useId 값이 밀린 것이 그 자리가 트리에 더해진 결과로 읽힌다(구현 코드를 읽지 않아 확정하지 않음).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 바꾼 골든마다 따른 계획 원문 줄을 1절과 6절에 적는다 | 1절 원문 인용 넷, PR 본문 확인 기록 |
| V2 | 1 | integration | 게이트 래퍼 `--only` 로 대상 시험 넷 실행 | 6절 결과 줄 |
| V3 | 1 | static | `git diff --name-only origin/feat/e2-e3-54-23-TASK-17...HEAD` | 2절 골든과 이 문서만 나온다 |

## 5. 리스크·트레이드오프

- 골든을 통째로 다시 뽑아 렌더의 다른 회귀까지 묻힐 수 있다. 태그 단위 차이를 셈해 `timing_block` 덩어리와 useId 값 밖의 차이가 없음을 확인했다(3절 표).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 골든마다 따른 원문: 새 덩어리 자리는 ADR-0027 2.3 「`type_block` 바로 다음 형제로 `timing_block`(`section`)이 오고 안에 `timing_text`(`p`)와 진입이 차례로 있다」(사본 `context/TASK-5.md` 38줄), 골든 다시 뽑기는 ADR-0027 2.7 「시기 덩어리가 유형 다음에 들어와 … 기존 단언이 바뀐다. … 이 에픽의 동작 변경」(같은 사본 90줄)과 계획에서의 읽기 「앞 에픽 인수 시험(QA 경로)의 통째 비교 … QA 가 고친다」(같은 사본 93줄), 새 판 TASK-17 이 그 절과 글자가 같다는 `context/TASK-17.md` 17줄. V2 충족 · 다시 뽑기 전 같은 시험 넷이 TASK-17 가지 04aaf79a 에서 red(TC-seo-geo-aeo-010·TC-fortune-calendar-025·050 스냅숏 불일치, TC-fortune-calendar-051 은 로캘 여덟의 (다)·(라) 세션 O 16건 「골든과 다르다」). `corepack pnpm exec vitest run -u test/acceptance/seo-geo-aeo/golden-private.test.ts test/acceptance/fortune-calendar/golden-closed-phase.test.tsx test/acceptance/fortune-calendar/golden-non-korean.test.tsx` 로 스냅숏 10개 갱신 뒤 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-17 --only <네 시험>` → `GATE_PARTIAL_RESULT=green checks=1 sha=04aaf79a files=4`. 전체 게이트는 PR 본문 확인 기록에 적는다. V3 충족 · 변경 경로가 골든 10개와 이 문서뿐 | skip(골든 HTML 만 바꿈) | 확인함 · 다시 뽑기 전 같은 가지에서 네 시험이 red 였다(위 V2) | 테스트: 새 시험 없음. 다시 뽑은 골든의 시험 `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010, 결함 종류: 렌더 골든 기대값), `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025, 결함 종류: 렌더 골든 기대값), `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050, 결함 종류: 렌더 골든 기대값), `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051, 위 로캘 골든을 읽기만 함)<br>테스트 이름: 바꾸지 않음(TC-ID 앞머리 유지)<br>케이스 판단: 시험 코드를 바꾸지 않아 덮는 경우도 그대로다<br>주석 문체: 주석을 더하지 않음 |

## N. Notes

- 구현 흐름의 impl-plan·impl-worker subagent 를 띄우지 않았다. 바꾸는 것이 `vitest -u` 가 쓰는 골든 파일뿐이라 메인이 직접 돌리고 차이를 훑었다(TASK-12·13 선례).
