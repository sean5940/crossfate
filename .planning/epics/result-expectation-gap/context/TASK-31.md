# TASK-31 설계 사본 — TC-result-expectation-gap-008 의 2026-11-25 판(유료 안내 자리 골든의 기준 커밋)

이 파일은 2026-11-25 S4a 재진입(PRD 재승인 뒤)에서 둔 사본이다. TASK-31(QA, `tested-by` TC-008)이 따른다. 워커는 Product 를 읽지 못하므로 여기 옮겼다. TC-result-expectation-gap-008 에 한해 이 파일이 `context/TASK-22.md`·`context/TASK-0b.md` 의 사본을 이긴다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-25T13:35:52+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| epics/result-expectation-gap/test-plan.md | 4afad8a1316573adc84cdbfc415f5fb1e8bd5b7d | c71fb9e05beb24ab17a5f61a966d154996804a83d196b44b1d45c2efad08bfef |
| decisions/adr/0016-result-page-assembly.md | 0eb2a33e2006ceb68f4d030b106bdd4fa6995921 | 9a8da3b2c7cb7164a9ee9d93dc05fa7dbb14446c8edf64a4ef005af73593d930 |

## 2. 테스트 계획 원문 — TC-result-expectation-gap-008 전체

### TC-result-expectation-gap-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다
verifies: AC-result-expectation-gap-006, AC-result-expectation-gap-007; oracle: golden

- 전제: 골든은 기준 커밋에서 `R_MAIN` 을 세 구매 상태(사지 않음·열기 전·연 구매)로, 로캘 `ko` 로 결과 페이지를 렌더해 뽑은 유료 안내 자리 안 조각이고 `test/acceptance/result-expectation-gap/__golden__/paid-slot.<상태>.ko.html` 로 커밋돼 있다. 기준 커밋은 `git merge-base origin/main <epic root>` 가 내는 커밋, 곧 epic root 가 마지막으로 받아들인 main 커밋이다(ADR-0016 2절 「기존 인수 시험 맞추기」, Q-result-expectation-gap-33 답대로 [log:34]). 그 main 에는 이 에픽의 첫 판과 ADR-0029 코드가 들어 있어 기준 커밋 렌더에 `01.paid_slot` 이 있고 사지 않음 자리 안은 안내 카드(`GUIDE_CARD`)다. 이 에픽은 자리 안을 바꾸지 않으므로(REQ-result-expectation-gap-006, ADR-0016 2절 `paid_slot`) 그 main 의 자리 안이 AC-result-expectation-gap-007 의 「바뀌기 전 판」 이다. 조각은 그 렌더의 `01.paid_slot` 자식 HTML 이고 지금 판의 `01.paid_slot` 자식 HTML 과 같은 범위다. 골든 파일 머리 주석에 선택자와 기준 커밋 sha 가 있다. 커밋된 골든의 sha 가 지금 기준 커밋과 다르면 이 에픽 task 가 지금 기준 커밋에서 다시 뽑는다. 자리 안을 바꾸는 다른 에픽의 PR 은 그 PR 에서 이 골든을 다시 뽑는다(ADR-0029 2.9 가 그렇게 했다). 결과 id 는 픽스처가 고정한 `R_MAIN` 이라 골든이 실행마다 흔들리지 않는다. 결제 진입에 결과 아이디를 넣으려고 구현을 바꾸지 않고 골든에 결과 아이디가 있기를 따로 요구하지 않는다(Q-result-expectation-gap-36 답대로 [log:37]이 Q-result-expectation-gap-35 답 [log:36] 의 「결과 아이디가 든 렌더」 를 대신한다). 사지 않음 골든이 유료 상품 안내와 결제 화면 진입 링크의 골든이다. 결제 화면 쪽 골든(ADR-0029 2.9)은 epic-20261104 의 것이고 이 TC 의 판정에 들지 않는다. `en` 은 골든을 두지 않는다. 사지 않은 `en` 은 자리가 없고(TC-result-expectation-gap-006), 산 `en` 의 자리 안 요소는 TC-result-expectation-gap-007 이 `ko` 와 Key 목록으로 견준다.
- 동작: 지금 판에서 같은 세 경우를 창작자 문맥으로 렌더해 `01.paid_slot` 의 자식 HTML 을 얻는다. 이 에픽이 자리 안에 더하거나 바꾸는 것이 없으므로(ADR-0016 2절 `paid_slot`) 지금 판 조각을 고치지 않고 그대로 골든과 견준다. 견주기 전에 사지 않음 조각에 `GUIDE_CARD` 가 정확히 하나이고 `01.paid_checkout_entry` 가 0개인지, 산 결과 두 조각에 `GUIDE_CARD` 가 0개인지 본다(골든이 옛 결제 폼 판이 아님). 골든 머리 주석의 커밋 sha 가 비어 있지 않은지 본다.
- 관측 결과: 세 자리 조각이 모두 골든과 글자 그대로 같다. 결과 id 가 골든에 있는지는 따로 보지 않는다(Q-result-expectation-gap-36 답대로, TC-result-expectation-gap-006 도 결과 id 를 마크업에서 따로 보지 않아 두 TC 가 맞서지 않는다). 대조로 골든 하나의 글자 하나를 바꾼 사본과 견주면 다르다고 나온다(견줌이 빈 비교가 아님).

1절 Key 표기 가운데 이 TC 가 쓰는 줄:

> `GUIDE_CARD` = `ux.epic_20261104.03.guide_card`·`GUIDE_BUTTON` = `ux.epic_20261104.03.guide_button`(판매가 열린 판의 사지 않은 결과에서 유료 안내 자리 안에 놓이는 안내 카드와 그 안의 결제 화면 진입 링크, ADR-0029 2.1·6절).

## 3. 테스트 계획 N절 24 요지(TC-008 에 닿는 줄)

- TC-006·007·008 의 글을 ADR-0029 코드가 든 epic root 판에 맞췄다. 골든은 기준 커밋의 `01.paid_slot` 자식 HTML 그대로 견주고 속성 지우기를 걷었다. 이것은 계획 글을 epic-20261104 가 이미 옮긴 시험 줄(ADR-0029 2.9)에 맞춘 것이라 이 세 TC 의 시험을 새로 쓰라는 뜻이 아니다.
- 확인하지 못한 것(TASK 가 확인해 적는다): 커밋된 유료 안내 자리 골든의 기준 커밋이 지금 merge-base 와 같은지, 자리 안 문구에 시행 시각으로 갈리는 판이 있어 골든이 날짜에 따라 달라지는지(epic-20261104 discoveries.md 2026-11-13 TASK-8 줄이 그런 경우를 적었다). 날짜로 갈리면 골든 렌더와 지금 렌더가 같은 시각을 쓰도록 기존 시각 고정 방식을 따르고 이 계획을 S3 에서 고친다.

## 4. S4a 가 Source 에서 본 것 (작업 트리 `epic/result-expectation-gap`, HEAD `b0700865`, 2026-11-25)

- 골든 세 파일은 `test/acceptance/result-expectation-gap/__golden__/paid-slot.{unpurchased,locked,opened}.ko.html` 이다. `paid-slot.unpurchased.ko.html` 머리 주석 2행이 `뽑은 커밋 sha: f1855dba363e7a9102f04e9bf3a2452fedcb1f1d` 다.
- 이 세션은 git 명령을 돌리지 못해 그 sha 가 지금 `git merge-base origin/main origin/epic/result-expectation-gap` 와 같은지 보지 못했다. epic root 는 그 뒤 main 을 여러 번 받아들였다(INDEX N절 2026-11-21 줄).
- 견주는 시험은 `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 다. 골든을 다시 뽑은 앞 절차는 `.planning/epics/result-expectation-gap/impl/TASK-22.md` 에 있다.

## N. Notes

- 이 에픽은 자리 안을 바꾸지 않는다. 그래서 다시 뽑은 조각 본문은 커밋된 골든 본문과 글자 그대로 같아야 하고 달라지는 것은 머리 주석의 sha 줄뿐이어야 한다. 본문이 다르면 자리 안이 main 과 epic root 사이에서 바뀐 것이다.
