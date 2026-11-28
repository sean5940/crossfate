<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: result-expectation-gap
task-id: TASK-32
deps: [TASK-0m, TASK-25]
kind: scaffold
owner_function: qa
risk: low
authors: [TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-32.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-27.md
  - .planning/epics/result-expectation-gap/tasks/TASK-33.md
supersedes: null
superseded-by: null
---

# TASK-32: TC-result-expectation-gap-035 (3) 에 서비스 이름 줄을 세지 않는 조건 (ㄷ) 과 대조 마크업 (e)~(j) 를 더한다

## 1. 목적

- 연결되는 brief 능력 (Capability): NFR-result-expectation-gap-04·AC-result-expectation-gap-026(접힘 밖 덩어리 5개 이하)과 2026-11-27 S3 재진입 판 테스트 계획 TC-035 (3) 의 조건 (ㄷ)(원문은 `context/TASK-32.md` 2.2). UXDR-0048 의 서비스 이름 줄은 결과 본문 밖 머리 칸의 `p` 라 지금 세는 법으로는 묶음 하나가 되어 가장 많은 경우가 6 으로 red 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-33 이 서비스 이름 줄을 더해도 TC-035 가 이름 줄을 세지 않고 n ≤ 5 를 그대로 판정한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 의 TC-035 `it` 블록 하나와 그 블록이 쓰는 파일 안 (3) 세는 함수.
    - (3) 세는 함수에 조건 (ㄷ) 을 더한다. 네 조건(한 줄 `p`, `data-result-part="header"` 안, 자신과 머리 칸 안 조상에 `data-ux-key` 없음, 머리 칸 안에서 앞에 `p`·`h1`~`h6`·`li` 없음)을 모두 채우는 `p` 만 뺀다.
    - 뺀 요소마다 `서비스 이름 줄(세지 않음): <글>` 한 줄을 경우마다 출력한다. 이름 글자는 판정에 쓰지 않는다.
    - 대조 마크업 여섯 (e)~(j) 를 2.2 의 기대값(묶음 수·뺀 요소 수)대로 같은 세는 함수에 돌린다. 앞 판의 (a)~(d) 는 그대로 둔다.
    - 기준값 (3) 의 「빼는 것은 딸린 안내 하나와 서비스 이름 줄 하나뿐」 을 출력 단언에 반영한다(서비스 이름 줄 뺀 요소는 경우마다 많아야 하나).
  - 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-32.md`.
- 명시적 제외 (non-goals): `apps/web/**`(서비스 이름 줄 부품과 페이지 자리는 TASK-33), 새 심볼 `getResultServiceName`·`ResultServiceNameLine` import, TC-035 의 (1)·(2)·(4)·기준값 숫자, 딸린 안내 조건 (ㄱ)·(ㄴ), 다른 TC 블록과 다른 시험 파일, `it` 수·TC-ID 앞머리, `skip`·`todo`·`only`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-25 머지 뒤의 TC-035 결과(green), 같은 파일의 대조 (a)~(d) 결과, `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 가 읽는 이 에픽 시험 수.

## 3. 의존성

- 선행 task: TASK-0m, TASK-25(TASK-27 이 TASK-25 가지에서 같은 `page-chunks.test.ts` 를 2026-11-25 판 글로 고쳤다. epic root 판은 그 앞 판이라 TASK-25 머지 전에 고치면 같은 파일을 두 가지에서 고쳐 겹친다)
- 외부 자원·결정:
  - 착수 때 `rg -n "딸린 안내" integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 가 0줄이면 TASK-25(와 TASK-27 고침)가 epic root 에 들지 않은 것이다. 그때는 시험을 고치지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다.
  - 승인된 테스트 계획이 TC-035 에 `baseline: green` 을 달았다. 서비스 이름 줄이 아직 없는 epic root 에서 (ㄷ) 로 뺀 요소는 0개이고 n 은 앞 판과 같다. 그래서 고친 뒤에도 green 이어야 한다.
  - 고친 뒤 TC-035 가 red 면 조건을 넓히거나 `skip` 하지 않는다. 실패 메시지 첫 줄과 경우 이름, 뺀 요소 출력 줄을 PR 본문에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다.
  - TASK-33(서비스 이름 줄 구현)이 이 task 에 기댄다. 이 task 가 먼저 들어야 TASK-33 PR 에서 TC-035 가 green 이다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 와 `.planning/epics/result-expectation-gap/impl/TASK-32.md` 밖의 경로를 담지 않는다. 출력을 PR 본문에 싣는다.
- [ ] V2 [integration, baseline green]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 에서 TC-result-expectation-gap-035 가 실행 1·skip 0 으로 통과한다. 출력의 `접힘 밖 덩어리:` 줄 열여섯과 `서비스 이름 줄(세지 않음):` 줄(지금 epic root 에서는 0줄)을 PR 본문에 싣는다.
- [ ] V3 [integration]: 같은 실행에서 대조 마크업 (e)~(j) 여섯의 묶음 수·뺀 요소 수가 `context/TASK-32.md` 2.2 값과 같다는 단언이 있다. 해당 줄 번호를 PR 본문에 싣는다. 대조 (a)~(d) 단언 줄은 diff 에서 바뀌지 않았다.
- [ ] V4 [static]: `rg -n "getResultServiceName|ResultServiceNameLine|교차운세|Crossfate" integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 가 0줄이다(이름 글자와 새 심볼을 판정에 쓰지 않는다). `rg -n "\.skip|\.todo|\.only" integration_test/acceptance/result-expectation-gap/page-chunks.test.ts` 가 0줄이다. 출력을 PR 본문에 싣는다.
- [ ] V5 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 통과·실패 시험 목록이 base(epic root)와 같다. 두 목록을 PR 본문에 싣는다.

## N. Notes

- `authors` 로 둔 까닭: TC-035 의 시험 글을 이 task 가 새 판으로 쓴다. 승인된 테스트 계획이 `baseline: green` 을 달아 작성 뒤 green 이 맞다(TASK-29 와 같은 꼴).
- TASK-25 뒤에 두는 까닭과 게이트: 이 task 는 TASK-25 가지에 든 `page-chunks.test.ts`(TASK-27 판)를 고친다. 그래서 TASK-25 의 `tested-by` 에서 TC-035 를 뺐다(TASK-25 N절 2026-11-27 재계획 소절). 끝나지 않은 엔지니어 task 가 이 task 앞에서 TC-035 를 쥐지 않는다. TC-035 를 `tested-by` 로 쥔 엔지니어 task 는 이 task 에 기대는 TASK-33 뿐이다.
- 조건 (ㄷ) 이 지금 머리 칸의 다른 `p` 를 삼키는 걱정(테스트 계획 N절 25)은 지금 코드에 없다. `ResultHeader` 는 `header > h1` 뿐이다(`context/TASK-32.md` 3절). 뺀 요소 출력이 이름 줄 밖의 글을 보이면 조건을 넓히지 않고 멈춘다.
- 남은 위험: TASK-25 가 사람 판단(PR #826 의 한 단 전환 갈래)에서 오래 서면 이 task 와 TASK-33 이 함께 기다린다. 그때 재계획은 TC-035 고침을 TASK-25 가지 위 시험 수정으로 옮길 수 있다.
- stack_references: ~/.ai-config/references/test-conventions.md
