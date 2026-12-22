# TASK-3 정본 사본

워커는 Product 를 읽지 못한다. 이 task 가 따르는 원문은 아래에 있다.

- TC 원문: TC-reading-accuracy-fix-009·013 은 `context/TASK-0d.md` 2절. 원본 product/epics/reading-accuracy-fix/test-plan.md 의 지금 판(git_blob e7fd55b334c04dc8c49ace91f33c3420a875b949)에서 두 TC 문장은 바뀌지 않았다. 이 판에서 바뀐 것은 1절 비교 규칙과 TC-002·010 뿐이고 TASK-4 몫이다.
- ADR-0073 사본: `context/TASK-0a.md` 2절. 원본 product/decisions/adr/0073-timing-sign-and-calc-fixes.md 의 지금 판(git_blob 08620107623ea5c062ffb1bf5c7f9aeeb211fd6f)은 2.12 와 3절 Risks 한 줄만 더했다(아래 3절).
- 질문 원문: product/epics/reading-accuracy-fix/questions.md (git_blob c68432d2f63df070ab6b0972a5280ab44ff3fcc1) Q-reading-accuracy-fix-03. 아래 1절에 옮겼다.

## 1. Q-reading-accuracy-fix-03 원문(그대로)

> Q-reading-accuracy-fix-03 [S4a] TASK-2(qa)가 지금 계획으로는 끝날 수 없어 needs_human 으로 멈췄다(PR #1042). 까닭은 둘이다. (가) TASK-1 이 판정을 바꿨는데 옛 판정으로 뽑은 기준 파일 셋을 다시 뽑는 일이 계획에 없다. `apps/web/test-support/__fixtures__/` 의 `subtype-regression-base.json`·`legacy-subtype-results.json`·`share-image-baseline.json` 이다. 그래서 epic-20261116 시험 환경(node)·TC-002·006·007, epic-20261116-i2 TC-001·007, epic-20261116-i3 TC-005 일곱이 새로 실패한다. 이 파일은 엔지니어 소유이고 TASK-2 V3 이 `apps` 변경을 막는다. (나) TASK-2 V1 은 전체 인수 시험 실패 0 을 요구하는데 에픽 시작 커밋 `1d9abb11` 에서 이미 68건이 실패한다. main CI(실행 50964316715)도 68건 실패다. 어떻게 닫나? (추천: 엔지니어 task 하나를 더해 TASK-1 뒤에 두고 TASK-2 는 그 task 뒤로 둔다. 새 task 는 앞의 두 파일을 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <에픽 머리 커밋> --out … --legacy-out …` 로, 공유 그림 파일을 `node apps/web/scripts/dump-share-image-baseline.ts` 로 다시 뽑는다. 바뀐 칸이 이 에픽이 고친 계산에서 나온 것인지 확인해 PR 에 적는다. 스크립트의 가드와 시험은 끄지 않고 기준 파일을 손으로 고치지 않는다. 공유 그림 스크립트는 고정 Docker 이미지가 필요한데 2026-12-22 이 맥에는 docker 명령이 없다. 공개 저장소라 무료인 GitHub Actions `ubuntu-24.04-arm` 러너에서 임시 작업으로 같은 스크립트를 돌려 결과 파일을 받고 임시 workflow 는 머지 전에 뺀다. …)

이 계획이 고른 것: 추천안대로 엔지니어 task(TASK-3)를 TASK-1 뒤에, QA task(TASK-4, TASK-2 대신)를 그 뒤에 둔다. 임시 Actions workflow 는 `.github/`(인프라 소유)를 고치고 바깥 실행 결과를 내려받아야 해서 무인 워커 몫으로 두지 않았다. 사람이 고정 이미지로 뽑아 `context/reference/share-image-baseline.json` 에 두거나 docker 가 있는 머신에서 워커가 스크립트를 돌린다(task N절 기본 갈래).

## 2. 바뀌어도 되는 값과 바뀌면 회귀인 값

ADR-0073 1절 제약과 테스트 계획 5절에서 옮겼다(`context/TASK-2.md` 1절과 같다).

| 값 | 이 에픽 뒤 | 기준 파일에서 |
|---|---|---|
| 유형 키(시기 글자), 세부형, 시기 문장, 상세 리포트 시기 문단 | 바뀐다 | 바뀌어도 된다 |
| 자·사·오·해가 든 지지 십신, 그 결과 사주 점수와 소축 | 바뀐다 | 바뀌어도 된다 |
| 시각 있는 태국 요일(06:00 전, 수요일 밤) | 바뀐다 | 바뀌어도 된다 |
| 달 황경·달 별자리 | 바뀐다 | 바뀌어도 된다 |
| 공유 그림 응답 바이트(유형·문장이 그림에 든다) | 바뀐다 | 바뀌어도 된다 |
| E2 원값과 `band` 정의 | 그대로 | 바뀌면 회귀 |
| 자·사·오·해 밖 여덟 지지 칸 | 그대로 | 바뀌면 회귀 |
| 시각 없는 태국 요일 | 그대로 | 바뀌면 회귀 |
| 태양 황경·상승궁 | 그대로 | 바뀌면 회귀 |
| 유형 키 집합 32·유형 이름·유형 페이지 주소·유형 페이지 메타·`data-ux-key` 목록 | 그대로 | 바뀌면 회귀 |
| 지표 이벤트 이름·매개변수·세는 시점 | 그대로 | 바뀌면 회귀 |

## 3. ADR-0073 지금 판에서 더해진 절(사본)

원본 git_blob 08620107623ea5c062ffb1bf5c7f9aeeb211fd6f 3절 Risks 마지막 줄:

| 리스크 | 발현 시 영향 | 모니터링 방법 |
|---|---|---|
| 맥에서 커밋한 생성 파일(시기 보정 상수·골든)이 CI 의 `--check` 에서 부동소수 끝자리로 다르다(Q-reading-accuracy-fix-02 와 같은 원인) | AC-reading-accuracy-fix-007 시험이 CI 에서만 빨갛게 된다 | CIC-0002 리포트. 나면 생성기가 부동소수를 소수 열째 자리에서 반올림해 쓰게 고치고 생성 파일을 다시 뽑는다. 이 ADR 안의 고침이고 시험 한도는 바꾸지 않는다 |

2.12 사본은 `context/TASK-4.md` 2절이다.

## 4. 스크립트 사용법(Source 에서 확인, 2026-12-22)

- `node apps/web/scripts/dump-subtype-regression.ts --base-commit <40자 sha> --out <기준 파일 경로> [--legacy-out <옛 결과 덤프 경로>]`
  - 기준 커밋에 있던 `apps`·`packages` 파일을 고쳤으면 아무것도 쓰지 않고 종료 코드 1 이다. `apps/web/test-support/` 아래와 이 스크립트·그 시험은 가드에서 빠진다(`isGuardExempt`).
  - Node 판이 `.nvmrc` 와 다르면 종료 코드 1 이다.
  - `--check` 는 지금 판의 값과 커밋된 기준을 견준다. 다르면 경로를 내고 종료 코드 1 이다.
- `node apps/web/scripts/dump-share-image-baseline.ts [--image <이름@sha256:digest>] [--platform <linux/arm64>]`
  - `docker run --rm --platform linux/arm64` 으로 고정 이미지 안에서 뽑는다. `--image` 를 빼면 기준 파일의 `image` 를 쓴다.
  - 컨테이너 밖에서는 기준 파일을 쓰지 않는다. docker 가 없으면 종료 코드 1 이다.
  - 컨테이너는 한글 글꼴을 받으려고 바깥 네트워크를 쓴다.
- 공유 그림 해시 비교는 이미지·Node 판·플랫폼·아키텍처가 기준 파일과 모두 같을 때만 한다(`shareImageEnvMatches`). 밖에서는 키 목록과 값 꼴(64자 16진수)만 본다(`test/acceptance/epic-20261116-i4/share-image-baseline.test.ts` 머리 단언).

## 5. 사람이 둔 공유 그림 기준(2026-12-22 S4a 반복 1 확인)

- `.planning/epics/reading-accuracy-fix/context/reference/share-image-baseline.json` 이 있다. 그래서 task N절 기본 갈래 (가)로 간다. 이 파일을 `apps/web/test-support/__fixtures__/share-image-baseline.json` 자리에 글자 그대로 옮긴다.
- 확인한 것은 셋이다.
  - `arch` `arm64`, `platform` `linux`, `os` `Debian GNU/Linux 12 (bookworm)`, `nodeVersion` `22.23.4`, `image.name` `node:22.23.4-bookworm`, `image.digest` `sha256:386131d80f111363058fd205ddde9f534fd824ae056aef18f32268433a211c9f` 가 지금 기준 파일과 같다(V2 의 환경 칸).
  - `hashes` 키가 지금 기준 파일의 130 개에서 132 개가 됐다. 새 세부형 견본 id 가 바뀐 결과로 본다. V2 는 이 키 목록이 V1 뒤 세부형 견본 id 와 같은지 본다.
  - 이 파일을 어느 커밋에서 뽑았는지는 파일에 적혀 있지 않다.
- 기본 갈래: 키 목록이 V1 뒤 세부형 견본 id 와 다르면 옮기지 않는다. 그때 docker 가 있으면 (나)로 가고 없으면 `BLOCK_REASON=needs_human` 으로 멈춘다. 이유 줄에 다른 키를 적는다(손으로 맞추지 않는다).
