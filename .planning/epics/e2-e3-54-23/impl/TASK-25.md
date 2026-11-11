<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-12
last-reviewed: 2026-11-12
status: active
epic-key: e2-e3-54-23
task-id: TASK-25
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-25.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-24.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-24.md
  - .planning/epics/e2-e3-54-23/impl/TASK-24.md
  - .planning/epics/global-launch/context/TASK-0b.md
supersedes: null
superseded-by: null
---

# Impl: TASK-25 TASK-24 를 막은 QA 소유 시험 셋을 테스트 계획대로 고친다

## 판정 요약

- 만드는 것: TASK-24 PR 가지(`feat/e2-e3-54-23-TASK-24`, 68ef2875) 위에서 인수 시험 셋을 고친다. (1) TC-017·019 의 머리 단언 `assertEntryLabels` 가 ko 진입 글을 금액 글 `1,000원` 으로 채워 견준다. (2) TC-global-launch-023 의 무료 결과 구획 비교가 안내 자리와 함께 luck-deep 진입 링크도 걷어 낸다. (3) TC-seo-geo-aeo-010 의 `private-result.ko.html` 골든을 `vitest -u` 로 다시 뽑는다.
- 지금 판정할 것:
  1. TC-global-launch-023 의 비교 범위. 계획 원문은 「`free_result` 안 HTML 이 글자 그대로 같고(무료 결과 구획 목록과 결과 문장)」 다. 진입 링크는 구매 버튼·결제 구획을 그린 접속에만 서는 그 자리로 가는 길이라(ADR-0027 2.3) 괄호 안 「무료 결과 구획 목록과 결과 문장」 에 들지 않는다고 읽었다. 그래서 result-expectation-gap TASK-16 이 안내 자리를 뺀 것과 같은 방식으로 진입 링크를 비교에서 뺐다. 계획 문장을 바꾸지 않고 비교 범위만 좁힌 것이다. 이 읽기가 틀렸다면 진입을 나라와 무관하게 그리는 설계 결정이 필요한데 ADR-0027 4절 대안 I 가 그 길을 이미 거절했다.
  2. 골든 파일. task 2절 목록은 시험 파일 `golden-private.test.ts` 를 적었고 골든 HTML 은 적지 않았다. V2 「골든은 이 worktree 에서 다시 뽑는다」 가 목적이라 그 시험의 `__golden__/private-result.ko.html` 을 그 시험 몫으로 보고 바꿨다(TASK-12·18 과 같은 가정). 시험 파일 자체는 바꾸지 않았다.
- 남은 위험: 골든은 소유 쿠키 없는 국내 ko 렌더라 뒤 task 가 결과 본문 마크업을 더하면 다시 red 가 된다(TASK-12·18 과 같은 위험). `support/copy.ts` 119행의 `assertCopyMatchesSource` 도 ko 진입 글을 언어 판 가격표 문구로 채워 견준다. 이 task 2절 목록 밖이고 대상 시험 셋이 그 줄 때문에 red 가 되지 않아 손대지 않았다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 없음 | - | - |

## 1. 가정·전제

- 근거 원문(테스트 계획·ADR 사본):
  - `context/TASK-23.md` 15줄 테스트 계획 1절 「문구」: 「화면 명세 3절의 ko 줄 `10년 단위 인생 흐름 상세 보기 (1,000원)` 은 ko 판 가격 예시다. 그래서 틀에 `1,000원` 을 채운 글(`luckDeepEntryLabel('ko', '1,000원')`)이 그 줄과 글자 그대로 같은지만 보고, 화면에 보이는 금액은 위 「진입 글의 금액」 대로 그 접속의 `salePriceLabel` 과 견준다(Q-e2-e3-54-23-09 답).」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-23.md` 14줄 테스트 계획 1절 「진입 글의 금액」: 「기대값은 언어 판 하나의 고정 금액이 아니라 같은 접속 문맥(로캘·나라·판매 스위치)의 결제 화면 가격 칸이 보이는 금액 글 `obs.salePriceLabel` 이고」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-24.md` 34줄 ADR-0027 2.4: 「괄호와 「한 번만 결제」 같은 가격 줄 꼬리는 넣지 않고 금액 글만 낸다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-24.md` 30줄 ADR-0027 2.3: 「넷 밖에서도 그 페이지가 판매 자리를 하나도 그리지 않으면(`saleSpot === null`) 진입이 없다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-23.md` 45줄 TC-019 전제: 「진입이 없어야 하는 것: (가)·(나)·(다) 의 두 갈래, (라) 구매 없음·`ko`·접속 `DE`, (마) 구매 없음·`ko`·접속 `GB`」 <!-- style-exempt: 원문 인용 -->
  - `.planning/epics/global-launch/context/TASK-0b.md` 218줄 TC-global-launch-023 관측 결과: 「네 결과 페이지의 `ux.global_launch.02.free_result` 안 HTML 이 글자 그대로 같고(무료 결과 구획 목록과 결과 문장), 따로 만든 네 결과의 그 HTML 도 서로 같다.」 <!-- style-exempt: 원문 인용 -->
  - `context/TASK-23.md` 31줄 TC-017 자리: 「다른 브라우저에서는 `01.timing_block` 안에 `01.timing_text` 다음으로 있다.」 <!-- style-exempt: 원문 인용 -->
- 원 task 명세 `tasks/TASK-24.md` 58줄이 「앞 에픽 렌더 골든·인수 시험(QA 소유)이 진입이 생긴 것만으로 red 면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 끝낸다」 라고 하고 위 계획 원문도 같은 새 동작을 말한다. 계획과 원 task 명세가 어긋나지 않는다.
- 구현 코드는 읽지 않았다. 진입 링크의 Key 와 자리는 Key 레지스트리 사본(`support/keys.ts` 의 `01.luck_deep_entry`)과 골든 HTML 의 `data-ux-key` 로만 봤다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `integration_test/acceptance/e2-e3-54-23/support/headers.ts` | 수정 | `assertEntryLabels` 의 ko 진입 글을 `luckDeepEntryLabel("ko", "1,000원")` 으로 만들고 안 쓰는 `products` 읽기를 지운다 | read |
| `integration_test/acceptance/global-launch/offer-area.test.ts` | 수정 | `freeResultWithoutOffer` 가 안내 자리와 함께 `ux.e2_e3_54_23.01.luck_deep_entry` 요소도 걷어 낸다 | read |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | 다시 뽑음 | TC-seo-geo-aeo-010 골든 | `-u` 실행 |
| `.planning/epics/e2-e3-54-23/impl/TASK-25.md` | 새로 씀 | 이 문서 | - |

`golden-private.test.ts` 와 궁합·초대 골든(`private-match.ko.html`·`private-invite.ko.html`)은 `-u` 뒤에도 차이가 없었다.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 진입 링크가 생긴 화면에 맞춰 인수 시험 셋을 계획대로 고침 | 2절 파일 넷 | 대상 시험 셋 래퍼 `--only`, 전체 게이트 래퍼 |

골든 차이(`git diff --word-diff=porcelain --word-diff-regex='<[^>]*>|[^<]+'` 를 파일로 받아 더하고 지운 줄을 셈):

| 종류 | 줄 수 | 내용 |
|---|---|---|
| 더한 덩어리 | 1 | `<a href="#paywall" data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry" …>10년 단위 인생 흐름 상세 보기 (1,000원)</a>` 가 `timing_text` 문단 바로 뒤, `timing_block` 닫는 태그 앞 |
| 지운 줄 | 0 | 없음 |

- 이 골든은 소유 쿠키 없는(다른 브라우저) 국내 ko 렌더다. 결제 구획 `#paywall` 이 같은 HTML 에 있고 진입이 그 주소를 가리킨다. 진입 글의 금액 `1,000원` 은 같은 골든의 결제 구획이 보이는 국내 가격과 같은 금액이다.
- 원 task 워커가 적은 「반응 묶음의 감싸는 `div` 가 없어졌다」 는 이 골든에 나타나지 않는다. 다른 브라우저 렌더에는 반응 묶음이 없다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 바꾼 시험 줄마다 따른 계획 원문 줄을 1절과 6절에 적는다 | 1절 원문 인용, PR 본문 확인 기록 |
| V2 | 1 | integration | 게이트 래퍼 `--only` 로 대상 시험 셋 실행 | 6절 결과 줄 |
| V3 | 1 | static | `git diff --name-only origin/feat/e2-e3-54-23-TASK-24...HEAD` | 2절 파일 넷만 나온다 |

## 5. 리스크·트레이드오프

- TC-global-launch-023 에서 진입 링크를 걷어 내면 그 링크 자체의 회귀는 이 TC 가 보지 않는다. 진입의 수·자리·문구·목적지는 TC-e2-e3-54-23-017·019 가 나라와 구매 상태마다 단언하므로 덮는 곳이 따로 있다. 걷어 내는 것은 Key 가 붙은 진입 요소 하나뿐이라 시기 문단을 포함한 나머지 구획은 그대로 네 나라에서 견준다.
- 골든을 통째로 다시 뽑아 렌더의 다른 회귀까지 묻힐 수 있다. 태그 단위 차이를 셈해 진입 링크 한 덩어리 밖의 차이가 없음을 확인했다(3절 표).

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · 바꾼 줄마다 따른 원문. (가) `headers.ts` `assertEntryLabels` 의 `luckDeepEntryLabel("ko", "1,000원")`: 테스트 계획 1절 「문구」 「틀에 `1,000원` 을 채운 글(`luckDeepEntryLabel('ko', '1,000원')`)이 그 줄과 글자 그대로 같은지만 보고」(사본 `context/TASK-23.md` 15줄)와 「진입 글의 금액」 「기대값은 언어 판 하나의 고정 금액이 아니라」(같은 사본 14줄), ADR-0027 2.4 「괄호와 … 가격 줄 꼬리는 넣지 않고 금액 글만 낸다」(사본 `context/TASK-24.md` 34줄). (나) `offer-area.test.ts` `freeResultWithoutOffer` 의 진입 걷어 내기: TC-global-launch-023 관측 결과 「`free_result` 안 HTML 이 글자 그대로 같고(무료 결과 구획 목록과 결과 문장)」(사본 `.planning/epics/global-launch/context/TASK-0b.md` 218줄)와 ADR-0027 2.3 「판매 자리를 하나도 그리지 않으면 진입이 없다」(사본 `context/TASK-24.md` 30줄), TC-019 전제의 DE·GB 진입 없음(사본 `context/TASK-23.md` 45줄). (다) 골든 `private-result.ko.html` 의 진입 링크: TC-017 자리 「다른 브라우저에서는 `01.timing_block` 안에 `01.timing_text` 다음으로 있다」(사본 `context/TASK-23.md` 31줄). V2 충족 · 고치기 전 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-24 --only integration_test/acceptance/e2-e3-54-23/task6-luck-deep-entry.test.ts --only integration_test/acceptance/global-launch/offer-area.test.ts --only test/acceptance/seo-geo-aeo/golden-private.test.ts` 가 red(「무료 결과 구획의 종류 수: expected 2 to be 1」, TC-seo-geo-aeo-010 스냅숏 불일치, TC-017·019 머리 단언). 고친 뒤 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u` 로 스냅숏 1개 갱신, 같은 래퍼 명령 → `GATE_PARTIAL_RESULT=green checks=1 sha=68ef2875 files=3`. 전체 게이트 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/e2-e3-54-23-TASK-24` → `GATE_VERIFY_RESULT=green checks=5 sha=68ef2875 tree=b525ff0154f19b18fb6fdfcca30dc9668259ad34`. V3 충족 · 변경 경로가 2절 파일 넷뿐 | skip(인수 시험과 골든만 바꿈. worktree 에 `graphify-out/graph.json` 없음) | 확인함 · 고치기 전 같은 가지에서 대상 시험 셋이 red 였다(위 V2) | 테스트: 새 시험 없음. 고친 시험 `integration_test/acceptance/e2-e3-54-23/support/headers.ts`(TC-e2-e3-54-23-017·019 머리 단언, 결함 종류: 단위 변환 — 금액 글 대신 가격표 문구를 채움), `integration_test/acceptance/global-launch/offer-area.test.ts`(TC-global-launch-023, 결함 종류: 화면 동작 — 비교 범위), 다시 뽑은 골든의 시험 `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010, 결함 종류: 렌더 골든 기대값)<br>테스트 이름: 바꾸지 않음(TC-ID 앞머리 유지)<br>케이스 판단: 케이스 수는 그대로다. 023 은 견주는 범위에서 진입 요소 하나만 빠졌다<br>주석 문체: 더한 주석 둘(`assertEntryLabels` 머리, `freeResultWithoutOffer` 머리) 직역·의인화 0건 |

## N. Notes

- 구현 흐름의 impl-plan·impl-worker subagent 를 띄우지 않았다. 바꾸는 것이 시험 두 줄과 `vitest -u` 가 쓰는 골든 하나라 메인이 직접 고치고 차이를 훑었다(TASK-12·18 선례).
- 인수 시험 전체(`corepack pnpm test test/acceptance integration_test/acceptance`, JSON 리포트)를 고친 트리에서 돌렸다. 920건 가운데 912건 통과, 8건 red 다. 원 task 가지에서는 12건 red 였고(`impl/TASK-24.md` 6절) 그 가운데 TC-e2-e3-54-23-017·019, TC-global-launch-023, TC-seo-geo-aeo-010 넷이 green 이 됐다. 남은 8건(TC-e2-e3-54-23-018·022·023·025·026·028·029, TC-epic-20261102-040)은 원 task 문서가 cut base 부터 red 로 적은 이름과 같고 이 task 범위 밖이다.
- 착수 지점: 68ef2875
