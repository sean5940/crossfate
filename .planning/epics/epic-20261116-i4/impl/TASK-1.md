<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-28
last-reviewed: 2026-11-28
status: draft
epic-key: epic-20261116-i4
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-1.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 CIC-0002 인수 job 을 공유 그림 기준과 같은 digest 고정 컨테이너에서 돌리고 전체 이력을 받는다

## 판정 요약

- 지금 판정할 것: 없음. task V 와 ADR-0053 7절이 정한 줄만 바꿨다.
- 미결 사안: 없음.
- 작은 변경 예외: 바꾼 파일이 `.github/workflows/ci.yml` 하나이고 batch 가 하나라 subagent 없이 워커 세션이 직접 고쳤다.
- 화면 명세: 없음(UI task 아님).

## 1. 가정·전제

- A1: 이미지 값은 기준 파일 `apps/web/test-support/__fixtures__/share-image-baseline.json` 의 `image.name` 과 `@` 와 `image.digest` 를 이은 문자열이다. `arch` 는 `arm64` 이고 digest 는 `impl/TASK-0a.md` 확인 5 의 linux/arm64 digest(`sha256:386131d8…211c9f`)와 같다.
- A2: `runs-on` 은 바꾸지 않는다(task Notes, ADR 밖 결정). GitHub `container:` job 은 Linux 러너에서만 돈다. 맥 자체 러너(`vars.CI_RUNNER`)로 돌면 이 job 은 컨테이너를 띄우지 못한다. CIC-0002 는 필수 체크가 아니라 머지를 막지 않는다. AC-003 증거는 래퍼(`test:share-image:linux`) 실행이다.
- A3: 하네스 로컬 CI(`gate_verify.sh`)는 workflow `container` 를 따르지 않는다(TASK-0a 확인 8).

## 2. 영향 파일

| 파일 | 바꾸는 것 |
|---|---|
| `.github/workflows/ci.yml` | job `cic-0002-acceptance` 에 `container.image`, job `env` 의 `SHARE_IMAGE_BASELINE_IMAGE`, `actions/checkout` 의 `fetch-depth: 0` 과 설명 주석 |

## 3. Commit 로드맵

| batch | 커밋 | 검증 |
|---|---|---|
| 1 | `ci: CIC-0002 인수 job 을 공유 그림 기준 이미지 컨테이너에서 돌리고 전체 이력을 받는다` | 게이트 래퍼 전체, V2 값 대조, V3 래퍼 |

## 4. 검증 매핑

| V | 확인 방법 |
|---|---|
| V1 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base <cut base>` green, task 커밋의 바뀐 파일이 `ci.yml` 하나 |
| V2 | `git show` 로 바뀐 줄을 보고 기준 파일·`impl/TASK-0a.md` 확인 5 와 값 대조 |
| V3 | `corepack pnpm --filter @crossfate/web test:share-image:linux` 종료 0, (가)~(라) 단언 통과 |

## 5. 리스크·트레이드오프

- 맥 자체 러너가 `vars.CI_RUNNER` 로 남아 있으면 GitHub 에서 CIC-0002 가 컨테이너를 못 띄워 실패할 수 있다. 비필수 job 이라 머지는 막지 않는다. 러너 선택은 이 task 범위 밖이다(A2).
- 되돌림: 이 커밋을 revert 하면 앞 판으로 돌아간다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `gate_verify.sh --base 798b1051` 이 `GATE_VERIFY_RESULT=green checks=5 sha=24a63272`(전체 모드: 설치·`test --exclude '**/acceptance/**'`·typecheck·lint·build). task 커밋 `24a63272` 의 바뀐 파일은 `.github/workflows/ci.yml` 하나다. V2 충족 · 바뀐 줄은 job `cic-0002-acceptance` 안의 `container`·`image`·`SHARE_IMAGE_BASELINE_IMAGE`·`fetch-depth` 와 주석뿐이다. 두 값 모두 `node:22.23.4-bookworm@sha256:386131d80f111363058fd205ddde9f534fd824ae056aef18f32268433a211c9f` 로 기준 파일(`arch: arm64`)과 TASK-0a 확인 5 와 같다. job id·이름·인수 시험 명령·업로드 단계·`runs-on`·`timeout-minutes` 는 그대로다. V3 충족 · 래퍼가 종료 0, 「결과 122칸·궁합 8칸, 다른 칸 0개, 못 그린 칸 0개」, 1건 통과 | skip: CI 정의 파일만 바꿨고 코드 심볼이 없다 | 비교용 detached worktree(`origin/epic/epic-20261116-i4` 끝 `6b45d29d`, ci.yml 변경 없음)에서 같은 래퍼를 돌리자 (가) 의 `container image`·`env SHARE_IMAGE_BASELINE_IMAGE` 단언 둘이 `expected null` 로 red 였다. 해시 견줌은 그 판에서도 다른 칸 0개였다. 이 변경이 든 판에서는 green | 커밋한 시험 없음 |

### 확인 기록

- docker 데몬: `docker info` 가 서버 20.10.14, aarch64 를 냈다. 앞 두 시도를 막은 데몬 꺼짐은 풀렸다.
- 에픽 끝 대조: task 가지는 `798b1051` 에서 잘렸고 에픽 끝은 그 뒤 TASK-2 머지(`6b45d29d`)로 앞서 있다. 그 사이 에픽은 `.github` 를 건드리지 않았다(`git diff 798b1051 origin/epic/epic-20261116-i4 --stat -- .github` 빈 출력). 위 비교에서 에픽 끝의 해시도 기준과 같았다.

## N. Notes

- 이 커밋은 앞 워커 세션이 만들었다. docker 가 꺼져 V3 를 못 돌려 멈췄던 것을 이번 세션이 이어 받아 검증만 다시 했다.
