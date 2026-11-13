<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-13
last-reviewed: 2026-11-13
status: done
epic-key: result-expectation-gap
task-id: TASK-21
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [NFR-result-expectation-gap-03]
tested-by: [TC-result-expectation-gap-032]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-21.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-9.md
  - .planning/epics/result-expectation-gap/tasks/TASK-13.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-21-6c7db54c8a31
---

# TASK-21: 배포 체크리스트 「배포 빌드 확인」 이 골든을 다시 뽑은 뒤 에픽의 커밋도 `baseCommit` 출처로 받게 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-13 판 ADR-0020 2절 배포 순서 2 「배포 빌드 확인」 줄과 6절 체크리스트 근거 줄(`context/TASK-21.md` 사본). ADR-0026 2.8(e2-e3-54-23)·ADR-0029 2.9(epic-20261104)가 이 에픽 뒤에 `selection-base.json` 을 자기 커밋에서 다시 뽑기로 해, 지금 체크리스트 2.5 의 「`baseCommit` 이 `git merge-base origin/main origin/epic/result-expectation-gap` 과 같아야 한다」 는 이 에픽이 영어 처리방침 열림을 기다리는 동안 틀린 커밋을 요구한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 배포 직전 2.5 를 따라 `baseCommit` 이 (가) epic root 가 갈라진 main 커밋이거나 (나) 고르는 규칙을 바꾼 뒤 에픽이 다시 뽑은 커밋이고 그 커밋이 그 에픽 머지 기록에 있는지를 명령 출력으로 확인하고 근거 칸에 출처를 적는다. 그래야 배포 D 와 그 뒤 전환 대조(NFR-result-expectation-gap-03, TC-result-expectation-gap-032)가 맞는 빌드로 선다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.planning/epics/result-expectation-gap/deploy-checklist.md` 의 「2.5 배포 빌드 확인」 절(2026-11-13 계획 세션이 본 114~139행) 하나.
  - 명령 블록에 (나) 갈래 확인 명령을 더한다. 예: `git log --format=%H -1 <baseCommit>`(있는 커밋인지), `git log --oneline --ancestry-path <baseCommit>..origin/main --merges | head -5` 또는 `git branch -r --contains <baseCommit>`(main 이나 그 에픽 머지 기록에 드는지), `git log --format='%H %s' -- apps/web/server/results/__fixtures__/selection-base.json | head -5`(그 파일을 마지막으로 바꾼 커밋과 에픽).
  - 128행 「마지막 두 명령의 출력이 같아야 한다」 를 (가) 같다, 또는 (나) 다르면 `selection-base.json` 을 마지막으로 바꾼 커밋이 ADR-0026 2.8·ADR-0029 2.9 대로 다시 뽑은 에픽의 커밋이고 `baseCommit` 이 그 에픽 머지 기록에 있다, 로 바꾼다.
  - 표에 칸 「근거 `baseCommit` 출처((가) 갈라진 main 커밋 / (나) 다시 뽑은 에픽 이름과 그 머지 커밋)」 을 더한다. ADR-0020 6절 근거 줄과 같은 뜻이다.
- 명시적 제외 (non-goals): 다른 절(2.1~2.4, 2.6~)과 기준값, `selection-base.json`·골든 시험·코드, CI workflow(ADR-0020 7절의 같은 줄 맞춤은 인프라 트랙 몫이고 job 정의는 그대로다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 체크리스트 다른 항목의 상태·값 칸(사람이 적은 값이 있으면 그대로 둔다), TASK-9·11·13 이 둔 순서와 항목 이름.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 없음. TASK-19·20 과 같은 파일을 건드리지 않아 나란히 돈다.

## 4. 검증 기준

- [ ] V1 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `.planning/epics/result-expectation-gap/deploy-checklist.md` 와 `.planning/epics/result-expectation-gap/impl/TASK-21.md` 밖을 담지 않고, `git diff origin/epic/result-expectation-gap...HEAD -- .planning/epics/result-expectation-gap/deploy-checklist.md` 의 바뀐 줄이 모두 「2.5 배포 빌드 확인」 절 안이다(hunk 머리 행 번호를 PR 본문에 싣는다).
- [ ] V2 [static]: `rg -n "ADR-0026|ADR-0029|다시 뽑" .planning/epics/result-expectation-gap/deploy-checklist.md` 가 2.5 절 안에서 (나) 갈래 설명 줄과 표의 출처 칸을 보여 주고, `rg -n "출력이 같아야 한다" .planning/epics/result-expectation-gap/deploy-checklist.md` 의 줄이 (가)·(나) 두 갈래를 함께 적는다.
- [ ] V3 [static]: 2.5 의 새 명령을 이 PR 의 작업트리에서 한 번 돌린 출력(지금 `baseCommit` 값, 그 커밋이 있는지, `selection-base.json` 을 마지막으로 바꾼 커밋)을 PR 본문에 싣고 그 값이 (가)·(나) 가운데 어느 갈래인지 적는다. 명령 앞에 환경값 접두가 없다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-result-expectation-gap-032 는 `phase: post_deploy` 인 device_manual 이다. 이 task 는 그 서명 근거가 맞는 빌드에서 나오게 체크리스트를 고칠 뿐 서명하지 않는다.
- TASK-9·11·13 은 done 이라 다시 열지 않는다.
