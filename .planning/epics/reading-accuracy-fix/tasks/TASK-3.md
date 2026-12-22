<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: reading-accuracy-fix
task-id: TASK-3
deps: [TASK-1]
kind: impl
owner_function: engineer
risk: medium
implements: []
derived: true
derived-reason: TASK-1 이 판정을 바꿔 옛 판정으로 뽑은 시험 기준 파일 셋(엔지니어 소유)을 다시 뽑는 후속이다. 상류 REQ 가 아니라 Q-reading-accuracy-fix-03 답에서 나온다.
tested-by: [TC-reading-accuracy-fix-009, TC-reading-accuracy-fix-013]
authors: []
decided-by: [ADR-0073]
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
  - .planning/epics/reading-accuracy-fix/context/TASK-3.md
  - .planning/epics/reading-accuracy-fix/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 옛 판정으로 뽑은 세부형·공유 그림 기준 파일 셋을 스크립트로 다시 뽑기

## 1. 목적

TASK-1 이 유형 키·세부형 표·시기 문장을 바꿨다. 그런데 앞 에픽 회귀 시험이 읽는 기준 파일 셋은 옛 판정 그대로다. 그래서 앞 에픽 인수 시험 일곱이 새로 실패한다(Q-reading-accuracy-fix-03 (가)). 이 task 는 그 셋을 기존 스크립트로 다시 뽑는다. 바뀐 칸이 이 에픽이 고친 계산에서 나왔는지 확인해 PR 에 적는다.

- 연결되는 brief 능력: REQ-reading-accuracy-fix-005·006 의 회귀 보존(테스트 계획 5절).
- 끝나면: 앞 에픽 회귀 시험이 새 판정 기준으로 돈다. TASK-4 가 남은 실패를 1d9abb11 과 견줄 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `apps/web/test-support/__fixtures__/subtype-regression-base.json`
  - `apps/web/test-support/__fixtures__/legacy-subtype-results.json`
  - `apps/web/test-support/__fixtures__/share-image-baseline.json`
  - `.planning/epics/reading-accuracy-fix/impl/TASK-3.md`(구현 문서)
- 명시적 제외: 제품 코드(`apps`·`packages` 의 위 세 파일 밖). 재생성 스크립트 `regenerate-reading-data` 의 출력 여섯(TASK-1). 모든 인수 시험(`test/`·`integration_test/`, QA 소유). `.github/`. 기준 파일을 손으로 고치기. 스크립트의 가드·`--check`·시험 끄기.
- 건드리면 회귀 나는 것: `dump-subtype-regression.ts` 의 기준 커밋 가드, Node 판 고정(`.nvmrc`), 공유 그림 기준 파일의 `image`·`nodeVersion`·`platform`·`arch` 칸, TC-reading-accuracy-fix-009·013.

## 3. 의존성

- 선행 task: TASK-1(새 판정과 세부형 표 생성 파일).
- 외부 자원·결정: 공유 그림 기준은 고정 Docker 이미지가 있어야 뽑힌다. 워커 머신에 docker 가 없으면 사람이 뽑아 `context/reference/share-image-baseline.json` 에 둔다(INDEX N절 사람 대기 7, N절 기본 갈래).

## 4. 검증 기준

- [ ] V1: 브랜치 첫 변경으로 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <이 브랜치가 갈라진 epic/reading-accuracy-fix 커밋 40자> --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 이 종료 코드 0 이다. 그 뒤 `node apps/web/scripts/dump-subtype-regression.ts --check` 가 종료 코드 0 이다.
- [ ] V2: `share-image-baseline.json` 이 N절 기본 갈래 (가)나 (나)로 바뀌었다. 바뀐 파일의 `image`·`nodeVersion`·`platform`·`arch` 칸이 바꾸기 전 커밋 값과 같다. `hashes` 키 목록이 새 세부형 견본 id 와 같다.
- [ ] V3: `corepack pnpm exec vitest run test/acceptance/epic-20261116 test/acceptance/epic-20261116-i2 test/acceptance/epic-20261116-i3 integration_test/acceptance/epic-20261116` 에서 Q-reading-accuracy-fix-03 이 든 일곱이 모두 통과한다. 일곱은 epic-20261116 의 시험 환경(node)·TC-002·006·007, epic-20261116-i2 의 TC-001·007, epic-20261116-i3 의 TC-005 다. 같은 명령의 다른 실패는 이름과 실패 이유를 PR 본문에 적는다(TASK-4 가 1d9abb11 과 견준다).
- [ ] V4: `git diff --name-only epic/reading-accuracy-fix...HEAD -- apps packages test integration_test .github` 가 2절의 기준 파일 셋만 낸다.
- [ ] V5: `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix/pages.test.tsx test/acceptance/reading-accuracy-fix/regeneration.test.ts` 에서 TC-reading-accuracy-fix-009·013 이 green 이다.
- [ ] V6: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V7: PR 본문에 기준 파일마다 바뀐 칸 표가 있다. 칸마다 원인(유형 키 시기 글자·세부형 표·시기 문장·지지 십신·태국 요일·달 황경 가운데 하나)을 적는다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 순서(가드 때문에): `dump-subtype-regression.ts` 는 기준 커밋에 있던 `apps`·`packages` 파일이 바뀌면 아무것도 쓰지 않는다. `apps/web/test-support/` 는 가드에서 빠진다. 그래도 V1 을 브랜치 첫 변경으로 돌린다. 기준 커밋은 `git log -1 --format=%H epic/reading-accuracy-fix` 로 얻는다. 그 커밋에는 TASK-1 머지(b9123212)가 들어 있어야 한다.
- 기본 갈래: Node 판이 `.nvmrc` 와 달라 V1 이 종료 코드 1 이면 `.tool-versions`·asdf 로 고정 판을 고른 뒤 다시 돈다. 고정 판이 워커 머신에 없으면 `BLOCK_REASON=needs_human` 으로 멈추고 판 이름을 적는다(실행 환경이 없어 할 수 없는 일이다).
- 기본 갈래(공유 그림, Q-reading-accuracy-fix-03 답):
  - (가) `.planning/epics/reading-accuracy-fix/context/reference/share-image-baseline.json` 이 있으면 그 파일을 기준 파일 자리에 글자 그대로 옮긴다. 그 파일은 사람이 TASK-1 머지 뒤 커밋에서 같은 스크립트로 뽑은 결과다.
  - (나) 없으면 `node apps/web/scripts/dump-share-image-baseline.ts` 를 돌린다. `--image` 는 주지 않는다(기준 파일의 고정 이미지를 쓴다).
  - (가)도 없고 (나)가 docker 가 없어 종료 코드 1 이면 `BLOCK_REASON=needs_human` 으로 멈춘다. 이유 줄에 「공유 그림 기준은 고정 이미지 안에서만 뽑힌다. docker 가 없다」 를 적는다. 임시 GitHub Actions workflow 를 만들지 않는다(`.github/` 는 인프라 소유다).
  - 공유 그림 렌더는 코드와 세부형 견본에서만 나온다. V1 의 두 파일에 기대지 않아 (가)·(나) 어느 쪽이든 결과가 같다(`apps/web/test-support/share-image-baseline.ts` `renderHashes`).
- 기본 갈래: 바뀐 칸 가운데 이 에픽이 바꾸면 안 되는 값이 있으면 기준 파일을 손으로 고치지 않는다. 그런 값은 유형 페이지 주소·유형 이름·이벤트·자·사·오·해 밖 지지 십신·시각 없는 태국 요일·태양 황경·상승궁이다(`context/TASK-3.md` 2절). 그 칸과 차이를 PR 본문과 구현 문서 「판정 요약」 에 적고 진행한다. TASK-4 V1 이 회귀로 다시 본다(ADR-0073 1절 제약).
- 기본 갈래: V3 의 일곱 가운데 남은 실패가 시험 글의 기대값(QA 소유) 때문이면 고치지 않는다. 시험 이름과 단언을 PR 본문에 적고 TASK-4 로 넘긴다.
- 남은 위험: 공유 그림 해시는 고정 이미지 밖에서는 견주지 않는다(`shareImageEnvMatches`). 그래서 V3 은 키 목록과 머리 단언만 본다. 해시 값이 맞는지는 고정 이미지 안의 `--test` 로만 확인된다.
