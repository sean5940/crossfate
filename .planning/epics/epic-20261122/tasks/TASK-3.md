<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: todo
epic-key: epic-20261122
task-id: TASK-3
deps: [TASK-0m, TASK-2]
kind: impl
owner_function: qa
risk: low
implements: REQ-epic-20261122-006
tested-by: TC-epic-20261122-009
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 앞 에픽 골든 HTML 을 예전 일러스트 기준으로 다시 뽑기 (QA)

## 1. 목적

TASK-2 가 화면의 그림 주소와 `img` 속성을 바꾸면 그림 주소가 든 앞 에픽 골든 HTML 이 깨진다. 그 골든은 QA 소유 경로(`test/acceptance/`)라 이 QA task 가 갱신 명령으로 다시 뽑고 인수 시험 묶음 전체를 실패 0건으로 닫는다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261122-006(인수 시험과 결정 기록이 예전 일러스트를 기대한다, AC-epic-20261122-007)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 인수 시험 전체가 통과하고 골든 HTML 과 시험 글에 평면 그림 주소가 남지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 렌더 스냅숏: `test/acceptance/fortune-calendar/__golden__/` 의 결과·궁합 HTML(19개), `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html`. 손으로 고치지 않고 그 시험 파일을 갱신 명령(`-u`)으로 돌려 다시 뽑는다(`toMatchFileSnapshot`).
  - `context/TASK-3.md` 3절이 적지 않은 골든이 TASK-2 의 변경으로 깨졌으면(`TypeArt` 가 든 다른 화면의 골든) 같은 방식으로 다시 뽑고 PR 본문 발견 목록에 파일 이름을 적는다.
- 명시적 제외 (non-goals): 앱 코드(`apps/web/` 아래 어떤 파일도 쓰지 않는다), 그림 파일, 이 에픽 인수 시험(`test/acceptance/epic-20261122/`)의 본문과 골든 `pre-revert.json`, 스냅숏이 아닌 앞 에픽 인수 시험의 기대값(TASK-0d 가 맞춘 둘 밖), TC-epic-20261122-009 를 느슨하게 고치는 일, CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 골든 HTML 의 그림 밖 글자(문구·순서·구조화 데이터·다른 Key). 갱신 명령이 그림과 무관한 글자를 바꾸면 그 골든은 앞 에픽 보존 시험의 뜻을 잃는다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(화면이 예전 일러스트 주소와 새 틀·새 Key 를 내야 다시 뽑은 골든이 맞는다. 그 아래 TASK-1 의 파일·그림 판 값)
- 외부 자원·결정: `context/TASK-3.md`(TC-009 원문, ADR-0051 2.5 사본, 골든 목록), `context/TASK-0d.md` 1·3절(공통 규칙, 실행 환경). 새 외부 도구·계정이 없다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance integration_test/acceptance` 가 실패 0건이고 TC-epic-20261122-009 가 green 이다(게이트 층: integration). 인수 시험 디렉터리의 골든 HTML 과 시험 글에 `/types/` 아래 평면 그림 주소가 0건이고 자식 실행 리포트의 `numFailedTests` 가 0 이다.
- [ ] V2: `git diff epic/epic-20261122 -- test/acceptance/fortune-calendar/__golden__ test/acceptance/seo-geo-aeo/__golden__` 에서 바뀐 글자가 그림 `img` 자신의 속성(`src`·`class`·`width`·`height`·`data-ux-key`), 그림 미리 불러오기 `link` 의 `href`, 궁합 카드 유형 이름 요소의 `data-ux-key`, `TypeArt` 가 걷은 감싼 `div`·불러오는 중 표시뿐이다. 다른 글자가 바뀌었으면 다시 뽑은 것을 커밋하지 않고 원인을 PR 본문에 적어 `BLOCK_REASON=needs_human` 으로 멈춘다.
- [ ] V3: `grep -rlE "/types/[^ \"'<>)]*\.svg" test/acceptance/fortune-calendar/__golden__ test/acceptance/seo-geo-aeo/__golden__` 가 0건이다(다시 뽑은 골든에 평면 그림 주소가 없다).
- [ ] V4: 게이트 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 green 이다. 인수 테스트를 뺀 CI 필수 체크(CIC-0001 2번)와 같은 명령이다(게이트 층: unit).
- [ ] V5: `git diff --name-only epic/epic-20261122` 의 경로가 `test/acceptance/`·`integration_test/acceptance/` 의 `__golden__/` 아래와 `.planning/epics/epic-20261122/impl/` 아래에만 있다. `apps/web/` 변경과 `test/acceptance/epic-20261122/` 변경이 없다.

## N. Notes

- stack_references: `~/.ai-config/references/ui-quality.md`
- 갱신 명령 예: `corepack pnpm test test/acceptance/fortune-calendar test/acceptance/seo-geo-aeo -u`. 골든을 가진 시험 파일만 돌린다. 묶음 전체를 `-u` 로 돌리지 않는다(무관한 스냅숏까지 덮어쓴다).
- V1 은 길다(TC-009 가 묶음 전체를 자식으로 한 번 더 돌고 파일 안 시간 제한이 20분이다). 다시 뽑은 뒤 그 두 디렉터리만 먼저 돌려 보고 V1 은 마지막에 한 번 돈다.
- TC-009 는 이 에픽과 무관한 앞 에픽 시험의 실패에도 red 가 된다(테스트 계획 N절 「AC-007 의 위험」). 그런 실패가 나오면 TC-009 나 그 시험을 느슨하게 고치지 않고 실패 목록을 PR 본문에 적어 `BLOCK_REASON=needs_human` 으로 멈춘다. 다시 뽑은 골든이 화면 결함(틀린 주소, 빠진 Key, 그림 밖 글자 변화) 때문에 맞지 않으면 골든을 결함에 맞추지 않고 TASK-2 의 결함으로 적는다.
- 이 task 를 QA 로 둔 까닭: S4a 반복 1 의 게이트 `task_owns_check` 가 엔지니어 task(TASK-2) 범위의 이 골든 경로를 `task_path_foreign` 으로 막았다(Product `pipeline.yaml` `owns.qa.source`). TASK-2 가 머지된 뒤 이 task 가 머지되기 전까지 인수 job(CIC-0002, 비필수)은 이 골든들로 red 다.
- 남은 위험: 워커 허용 목록이 `corepack pnpm test … -u` 꼴을 받지 않으면 골든을 손으로 고치지 않고 `BLOCK_REASON=needs_human` 으로 멈춘다(INDEX N절 열린 점).
