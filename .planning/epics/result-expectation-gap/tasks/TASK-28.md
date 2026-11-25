<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: done
epic-key: result-expectation-gap
task-id: TASK-28
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-003]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-28.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-22.md
  - .planning/epics/result-expectation-gap/tasks/TASK-27.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-28-1f88667d71e0
---

# TASK-28: TC-result-expectation-gap-003 의 처음 접힘 단언을 2026-11-25 판 글(성격 설명 포함 모두 접힘, 조건 없음)로 되돌려 지금 epic root 에서 assertion 으로 실패하게 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): AC-result-expectation-gap-003(처음 렌더에서 나머지 구획은 제목만 보인다)과 2026-11-25 S3 재진입 판 테스트 계획 TC-003(원문은 `context/TASK-28.md` 2절). 테스트 계획 5절이 「이 에픽 시험 파일의 처음 접힘 줄이 CR 없이 풀려 있으면 그 줄은 이 계획과 어긋난 것」 이라고 적었다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. S5 가 AC-result-expectation-gap-003 을 승인된 AC 글로 판정한다. 지금 epic root 는 성격 설명 한 구획을 처음부터 펼쳐(ADR-0029 2.2) 그 AC 와 맞서므로 이 TC 는 red 로 남고, 그 차이가 상류 확인 요청의 답(CR 또는 코드 맞춤)으로 풀릴 때까지 드러나 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 의 TC-003 `it` 블록 하나(QA 소유 경로). 고칠 줄은 `context/TASK-28.md` 5절이 적은 처음 펼침 허용 줄뿐이다.
  - `expectedOpenIds`·`isOpenAt` 과 그 위 「CR 대기」 주석, `처음 펼친 구획 비율` 단언을 걷는다.
  - 모든 `02.section_toggle` 의 `aria-expanded` 를 `"false"` 로, 모든 `02.section_body` 의 `hidden` 있음을, 모든 `02.section_sentence` 가 숨은 본문 안임을 조건 없이 단언한다.
  - 네 경우(로캘 둘 × 문맥 둘)마다 `hidden` 이 없는 `02.section_body` 수 0 과 `aria-expanded="true"` 인 `02.section_toggle` 수 0 을 수로 단언한다. 실패 메시지에 경우 이름을 싣는다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`(처음 펼침 코드를 되돌리지 않는다, ADR-0016 2절 「ADR-0029 와의 관계」), TC-001 의 `it` 블록, 같은 `it` 의 다른 단언(입력 꼴·묶음 차례·기대 구획 목록·빈 구획 변형, `context/TASK-28.md` 5절), `page-chunks.test.ts`(TASK-27), epic-20261104 시험과 그 골든, `it` 이름·수 바꾸기, `skip`·`todo`·판을 가르는 분기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-001 결과, `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 가 읽는 이 파일의 TC-ID 둘·시험 수 2·skip 0, 이 에픽 다른 인수 TC 결과.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정:
  - 이 task 는 TC-003 을 green 으로 만들지 않는다. 고친 뒤 red 인 까닭이 처음 펼침(성격 설명 한 구획) 하나가 아니면(다른 구획도 펼쳐짐, 본문이 HTML 에 없음 등) 시험을 풀지 않고 실패 메시지 첫 줄과 경우를 PR 본문에 적어 `needs_human` 으로 멈춘다.
  - 고친 뒤 TC-003 이 green 이면(코드가 이미 모두 접음) red-first 가 서지 않는다. 그때는 시험을 바꾸지 않고 그 사실을 PR 본문에 적어 `needs_human` 으로 멈춘다(테스트 계획에 `baseline: green` 이 없다).
  - TASK-27 과 서로 기대지 않는다(파일이 다르다).

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/result-expectation-gap/page-order.test.ts` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-28.md` 밖의 경로를 담지 않는다. 같은 diff 의 hunk 가 모두 TC-003 `it` 블록 안이고 `it(` 이름 문자열이 바뀐 줄이 0이다(hunk 머리 목록을 PR 본문에 싣는다).
- [ ] V2 [integration, red-first]: `corepack pnpm test integration_test/acceptance/result-expectation-gap/page-order.test.ts` 에서 TC-result-expectation-gap-003 이 컴파일되고(import 오류·타입 오류 0) 실행 1·skip 0 이며 assertion 으로 실패한다. 실패 메시지 첫 줄이 처음 펼침 단언(성격 설명 토글의 `aria-expanded` 나 `hidden` 없는 `02.section_body` 수 기대 0)이다. 그 줄을 PR 본문에 싣는다. 같은 실행의 TC-result-expectation-gap-001 결과가 base(epic root)와 같다.
- [ ] V3 [static]: `rg -n "CR 대기|expectedOpenIds|isOpenAt|처음 펼친 구획 비율" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 0줄이고 `rg -n "\.skip|\.todo|\.only" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 0줄이다. `rg -c "it\(\"TC-result-expectation-gap-003" integration_test/acceptance/result-expectation-gap/page-order.test.ts` 가 1이다. 출력을 PR 본문에 싣는다.
- [ ] V4 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)의 TC-003 을 뺀 통과·실패 시험 목록이 base(epic root)와 같다. `integration_test/acceptance/epic-20261104/prior-acceptance.test.ts` 의 결과가 base 와 같다는 줄을 따로 적는다. 두 목록을 PR 본문에 싣는다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- `authors` 로 둔 까닭: TC-003 의 단언을 다시 쓰는 작성 task 이고 끝 상태가 assertion red 다(red-first). `tested-by` 로 두면 green 이어야 끝나는데 코드를 되돌리지 않는 한 설 수 없다. TC-003 을 `tested-by` 하는 구현 task 는 TASK-5(done)다.
- 이 TC 를 green 으로 만드는 task 를 계획에 두지 않았다. 테스트 계획 N절 23 상류 확인 요청의 답이 (a)(AC-003 CR)면 S3 가 TC 를 다시 쓰고, (b)·(c)면 재계획이 처음 접힘을 맞추는 엔지니어 task 를 둔다.
- 남은 위험: epic-20261104 의 시험이 이 파일의 처음 펼침 줄 글자를 따로 견주는지는 계획 세션이 돌려 보지 못했다. V4 가 base 대조로 드러낸다. 그런 시험이 red 가 되면 그 시험을 고치지 않고 목록으로 남겨 멈춘다.
- stack_references: ~/.ai-config/references/test-conventions.md
