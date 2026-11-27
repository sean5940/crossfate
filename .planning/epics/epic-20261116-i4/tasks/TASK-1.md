<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i4
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: infra
risk: medium
implements: [REQ-epic-20261116-i4-003]
tested-by: [TC-epic-20261116-i4-003]
decided-by: [ADR-0053]
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-1.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: CIC-0002 인수 테스트 job 을 공유 그림 기준과 같은 digest 고정 컨테이너에서 돌게 하고 전체 이력을 받게 한다

## 1. 목적

CI 정의는 인프라 소유다. ADR-0053 7절이 CIC-0002 에서 바꾸라고 정한 두 줄만 바꾼다. (가) job 에 `container.image` 와 job `env` 의 `SHARE_IMAGE_BASELINE_IMAGE` 를 둔다. 값은 TASK-0a 가 공유 그림 기준 파일에 적은 `name@digest` 다. (나) `actions/checkout` 에 `fetch-depth: 0` 을 둔다. 그래야 공유 그림 인수 시험이 CI 와 같은 환경에서 해시를 견주고(AC-003) 목록 검사가 B 커밋을 찾는다(AC-004).

- 연결되는 brief 능력 (Capability): REQ-epic-20261116-i4-003(AC-003), ADR-0053 2.4·7절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. CIC-0002 가 기준 파일과 같은 이미지에서 돈다. TC-003 이 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `.github/workflows/ci.yml` 의 job `cic-0002-acceptance` 블록 하나. 바꾸는 줄과 값은 `context/TASK-1.md` 2절이다.
- 명시적 제외 (non-goals): CIC-0001 job 전체. CIC-0002 의 명령·job id·이름·필수 여부·리포트 업로드 단계·`runs-on`·`timeout-minutes`(ADR-0053 7절 「바꾸지 않는다」). 공유 그림 기준 파일과 래퍼 스크립트(TASK-0a). 인수 시험(QA). 게이트 시험 `share image baseline image matches ci`(엔지니어 소유 `apps/web/test-support/`, TASK-3). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 다섯 명령과 그 순서. CIC-0002 의 artifact 이름 `ultra-acceptance-report`(하네스가 찾는 이름). `on:`·`permissions`·`concurrency`.

## 3. 의존성

- 선행 task: TASK-0m(TASK-0a 의 `share-image-baseline.json` 과 래퍼, TASK-0d 의 TC-003 시험이 epic root 에 있다).
- 외부 자원·결정: ADR-0053 2.4·7절(사본 `context/TASK-1.md`, S3 재개 판). TASK-0a 확인 5·8(`impl/TASK-0a.md`: linux/arm64 digest, 하네스 로컬 CI 가 `container` 를 따르지 않음, `CI_RUNNER` 실행기).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(`plan-infra-07`). `git diff --stat epic/epic-20261116-i4` 출력에 `.github/workflows/ci.yml` 한 파일만 있다.
- [ ] V2: `git diff epic/epic-20261116-i4 -- .github/workflows/ci.yml` 의 바뀐 줄이 job `cic-0002-acceptance` 안의 `container`·`image`·`SHARE_IMAGE_BASELINE_IMAGE`·`fetch-depth` 줄과 그 설명 주석뿐이다. `container.image` 와 `SHARE_IMAGE_BASELINE_IMAGE` 값이 둘 다 `apps/web/test-support/__fixtures__/share-image-baseline.json` 의 `image.name` 과 `@` 와 `image.digest` 를 이은 문자열과 같다. 그 digest 가 `.planning/epics/epic-20261116-i4/impl/TASK-0a.md` 확인 5 의 linux/arm64 digest 와 같다(기준 파일 `arch` 가 `arm64`). job id·`name: CIC-0002 acceptance`·인수 테스트 명령 줄·업로드 단계가 그대로다.
- [ ] V3: TC-epic-20261116-i4-003 이 통과한다(`corepack pnpm --filter @crossfate/web test:share-image:linux`). 머리 단언과 (가)~(라)가 모두 돌고 해시 견줌을 건너뛰지 않는다.

## N. Notes

- stack_references: `~/.ai-config/references/infra/github-actions.md`
- 이미지 플랫폼: ADR-0053 2.4(S3 재개 판)가 linux/arm64 manifest 로 정했다. TASK-0a 가 amd64 에뮬레이션에서 esbuild 가 죽어 arm64 로 뽑았다(`impl/TASK-0a.md` 확인 5). CI 는 하네스 로컬(Apple Silicon)에서 돈다. amd64 digest(`sha256:539d4d5b…`)를 쓰지 않는다.
- 실행기: ci.yml 19행 주석은 `CI_RUNNER` 가 맥 자체 러너라고 적는다. 하네스 로컬 CI(`gate_verify.sh`)는 workflow `container` 를 따르지 않고 필수 job 만 돈다(TASK-0a 확인 8). CIC-0002 는 필수 체크가 아니라 머지를 막지 않는다. 이 task 는 `runs-on` 을 바꾸지 않는다(ADR 밖 결정). AC-003 증거는 V3 래퍼 실행이다(ADR-0053 2.4·3절 리스크 표). PR 본문에 이 사실을 적는다.
- 값은 시크릿이 아니라 공개 이미지 이름이다. 시크릿·환경 값(`GA4_MEASUREMENT_ID`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ`)을 job 에 더하지 않는다(ADR-0053 7절).
- 되돌림: 이 커밋을 revert 하면 ADR-0003 판으로 돌아간다.
