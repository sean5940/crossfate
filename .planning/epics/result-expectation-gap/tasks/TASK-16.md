<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-16
deps: [TASK-5]
kind: scaffold
owner_function: qa
risk: medium
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-5.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-16-c6f0aa5c2422
---

# TASK-16: 결과 페이지 새 배치로 깨진 다른 에픽 인수 시험의 위치·접힘 밖 노출 단언만 새 배치에 맞추고 고친 단언 목록을 남긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): Q-result-expectation-gap-33 답([log:34])과 ADR-0016 2절 「기존 인수 시험 맞추기」 둘째 항목, 테스트 계획 5절 회귀 보존의 open-to-unlock·fortune-calendar·seo-geo-aeo 줄(`context/TASK-0a.md` 2.1, `context/TASK-0b.md` 2절 사본). ADR-0020 7절: 이 에픽 S5 는 CIC-0002 리포트와 로컬 실행으로 판정하므로 같은 job 이 함께 돌리는 다른 에픽 인수 시험이 S4b 안에서 green 이어야 한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-5 가 결과 본문 순서·접힘·빈 구획 빼기를 들인 뒤에도 `corepack pnpm test test/acceptance integration_test/acceptance` 의 다른 에픽 시험이 그 시험이 보는 AC 의 뜻을 바꾸지 않은 채 green 이고, 어떤 단언을 왜 고쳤는지 표로 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/{open-to-unlock,fortune-calendar,seo-geo-aeo,global-launch}/**` 와 `test/acceptance/` 아래 같은 에픽 디렉터리 가운데 결과 페이지(`/[locale]/result/[id]`)를 렌더하는 시험(지금 epic root 에서 `rg -l "result/|resultPageElement|ResultPage" integration_test/acceptance test/acceptance` 로 찾는다).
  - 고쳐도 되는 단언: 결과 페이지 안 문서 위치(결과 본문의 몇째 블록, 무엇의 앞뒤), 접힘 밖에 "보인다" 는 단언(ADR-0016 2절대로 접힌 구획 안으로 들어간 fortune-calendar 올해 영역·올해 상세 자리·지난해 목록·그룹 자리·남은 판 자리 등은 그 구획의 `02.section_toggle` 을 펼친 뒤로 옮기거나 "HTML 에 담겼다" 로 본다), 빈 구획을 남기라는 단언(Q-result-expectation-gap-31).
  - 고치지 않는 것: Key·문구·상태·응답에 없음 단언, TC-ID 앞머리와 시험 이름, 그 에픽 지원 모듈의 다른 시험이 쓰는 동작. 고치면 그 TC 가 보는 AC 의 뜻(무엇이 페이지에 있는가, 무엇이 응답에 없는가)이 바뀌는 단언은 고치지 않고 이 task 를 멈춰 그 에픽 CR 거리로 PR 본문에 올린다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·공유 설정 파일, 이 에픽 인수 시험(`**/result-expectation-gap/**`), TASK-5 배치와 상관없이 이미 red 이던 시험 고치기, 다른 에픽 테스트 계획·Product 문서 고치기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 고치지 않는 다른 에픽 시험의 결과, 이 에픽 인수 TC 결과.

## 3. 의존성

- 선행 task: TASK-5(결과 페이지 새 배치가 epic root 에 있어야 무엇이 깨지는지 보인다)
- 외부 자원·결정: ADR-0016 N절 상류 확인 요청 「다른 에픽 화면 자리」 의 답이 (b)·(c) 면 fortune-calendar 시험 기대가 달라져 이 task 를 다시 연다. 답 전에는 제안 (a)(접힌 구획 안) 판으로 맞춘다.

## 4. 검증 기준

- [ ] V1 [integration]: TASK-5 머지 직전 epic root 커밋(`git log --merges` 로 찾은 TASK-5 머지의 첫 부모)과 이 PR head 에서 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 각각 돌려, 머지 직전에 green 이던 `result-expectation-gap` 밖 시험이 이 PR head 에서 모두 green 이다. 두 실행의 실패 시험 목록을 PR 본문에 싣는다.
- [ ] V2 [static]: PR 본문에 표를 싣는다: 고친 시험 파일, 시험 이름(TC-ID 앞머리 포함), 바꾼 단언 줄(전·후), 그 TC 가 보는 AC, AC 의 뜻이 그대로인 근거. 고치지 않고 CR 거리로 올린 단언이 있으면 같은 꼴로 따로 적는다. 이 표는 ADR-0016 N절 「TASK-0a 가 Q-33 몫으로 적을 것」 을 대신한다.
- [ ] V3 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `integration_test/acceptance/**`·`test/acceptance/**`(이 에픽 디렉터리 `result-expectation-gap` 제외)와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-16.md` 밖의 경로를 담지 않는다. 같은 diff 에서 `it(`·`test(` 이름 문자열이 바뀐 줄이 0이고, `rg -n "\.skip|\.todo|\.only"` 로 새로 생긴 줄이 0이다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 다른 에픽 시험을 고치는 쓰기 범위는 QA 소유 경로(`integration_test/acceptance/**`·`test/acceptance/**`)라 엔지니어 task(TASK-5)가 하지 않고 이 task 가 맡는다. TASK-5 PR 은 깨진 시험 목록만 적는다(TASK-5 N절 재계획 소절).
- 이 task 는 이 에픽 TC 를 쓰지 않아 `authors` 가 없다. 깨진 시험이 하나도 없으면 V2 표를 「없음」 으로 두고 V1·V3·V4 만 확인해 끝낸다.

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-36·37 뒤)

- Q-37 「이 에픽 폴더로 좁힘」 [log:38]: 「`process.env.ENABLED_LOCALES` 대입 0줄」 조건은 이 에픽 인수 시험 폴더에만 걸린다(`context/TASK-0b.md` 2절 1절 「영어 문맥」·4절·5절). fortune-calendar 인수 시험 파일을 위치·접힘 단언 때문에 고칠 때도 그 파일의 `process.env.ENABLED_LOCALES` 대입 줄은 지우거나 `vi.mock` 으로 바꾸지 않고 그대로 둔다. V3 의 diff 에서 대입 줄이 바뀌지 않았다는 확인을 PR 본문에 한 줄 적는다.
- Q-36 은 이 에픽 TC-006·008 몫이라 이 task 범위가 바뀌지 않는다.
