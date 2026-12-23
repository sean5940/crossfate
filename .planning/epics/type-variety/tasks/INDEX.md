<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: active
epic-key: type-variety
input-docs:
  - .planning/epics/type-variety/brief.md
related: [ADR-0079]
supersedes: null
superseded-by: null
---

# type-variety — Task Index

## 1. 개요

32유형의 영역 글자를 가르는 값을 0 에서 다른 값으로 옮겨 쏠림을 푼다. 새 값은 점검 표본 A 의 중앙값에서 출발해 유형이 더 고르게 나뉘는 쪽으로 옮긴 것이다(ADR-0079 2.1). 그 위에 태어난 날 366 과 입춘 기준 띠 12 로 정하는 4,392칸 자기 유형을 얹어 개인 결과의 유형 이름 자리에 글로 보인다(PRD REQ-001~007, ADR-0079). 새 화면·구획·이벤트·주소는 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync type-variety     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify type-variety   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 가르기 순수 함수·자기 칸 스텁·시험 도움·바꾸기 전 덤프 명령 | todo | _N/A_ | 7 |
| [TASK-0c](./TASK-0c.md) | 인수 테스트 job 에 영향 보고 artifact 올리기 한 단계 더하기 | done | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 17개와 바꾸기 전 덤프, 유형 키에 매인 앞 에픽 시험 고치기 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 영역 글자를 새 가르는 값으로 가르고 유형 자료를 다시 뽑아 영향 보고를 낸다 | todo | TASK-0m | 9 |
| [TASK-2](./TASK-2.md) | 태어난 날과 띠로 4,392칸 자기 유형을 정하고 글을 엮어 개인 결과에 보인다 | todo | TASK-0m, TASK-1 | 9 |

## 3. 실행 순서

```
TASK-0a  ‖  TASK-0c
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
```

AC 커버리지(모두 must):

| AC | TC | 작성 task(authors) | 검증 task(tested-by) |
|---|---|---|---|
| AC-type-variety-001 | 001, 002 | TASK-0d | TASK-1 |
| AC-type-variety-002 | 003, 004, 008 | TASK-0d | TASK-1 |
| AC-type-variety-003 | 005, 006 | TASK-0d | TASK-2 |
| AC-type-variety-004 | 007 | TASK-0d | TASK-2 |
| AC-type-variety-005 | 009, 010 | TASK-0d | TASK-2 |
| AC-type-variety-006 | 011, 014, 015, 016, 017 | TASK-0d | TASK-2 |
| AC-type-variety-007 | 012, 013 | TASK-0d | TASK-2 |

EVT-type-variety-01~04 를 `observes` 로 잇는 TC-type-variety-014~017 은 TASK-0d 의 인수 시험에 든다.

## N. Notes

- 2026-12-23 S4a 엔지니어 반복 1 에서 썼다. 직전 findings 없음.
- 2026-12-23 재계획(Q-type-variety-01). 직전 findings 없음.
  - 까닭: TASK-0a 가 중앙값으로 가르면 가장 큰 유형이 12.5% 라 합격선 12% 를 못 넘는다고 재고 멈췄다. PRD·ADR-0079·테스트 계획이 가르는 값 규칙으로 바뀌었다. 합격선 네 가지는 그대로다.
  - 바꾼 것: TASK-0a 의 셈과 V1·V5, TASK-0d 의 TC-type-variety-002 와 V4, TASK-1 의 가르는 값 문장, `context/` 사본과 해시. task 수·의존성·TC 배정은 그대로다.
  - 상태: TASK-0a 를 `blocked` 에서 `todo` 로 되돌렸다. 멈춘 질문의 답이 상류에 들어와 재개 조건이 찼다. TASK-0c 는 머지됐고 새 상류가 바꾸지 않아 `done` 으로 둔다.
- 에픽 시작 커밋: `3454320c`(계획 시점 `epic/type-variety` 머리). 회귀 대조의 기준이다.
- 진입 웨이브: 인수 시험 경로 `test/acceptance/**` 가 QA 소유라 스텁(TASK-0a)과 시험(TASK-0d)을 나눴다. 앞 에픽 reading-accuracy-fix·reading-accuracy-calendar 와 같은 나눔이다. TASK-0b 는 없다(ADR-0069).
- TASK-0c 를 둔 까닭: CI 는 이미 있다. ADR-0079 7절이 `type-variety-impact` artifact 단계 하나를 더하라고 정했고 workflow 파일은 인프라 소유다. CI 골격을 새로 만드는 task 가 아니다.
- 구현 task 를 둘로 나눈 까닭: 한 워커 세션에 넘치는 양이다. TASK-1 은 가르는 값·재생성에 더해 표가 바뀐 유형의 세부형 글을 다시 쓴다. TASK-2 는 새 글 522개(날짜 366·띠 12·잇는 문장 144)를 쓴다. 둘을 합치면 제품 코드와 자료가 1,200줄을 크게 넘는다. 고치는 파일은 겹치지 않는다.
- TASK-2 가 TASK-1 에 기대는 까닭: TC-type-variety-012 가 새 유형 키와 새 칸을 한 시험에서 본다. TASK-2 가 이 에픽의 통합 확인(전체 인수 시험·운영 빌드·SEO)도 맡는다. TASK-0m 뒤 사슬은 둘이다.
- 게이트를 뺀 묶음은 다섯이다(0a·0c·0d·1·2). 상한에 닿았다.
- `ultra.config.json`: 작업 디렉토리 루트에 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 이 세션은 고치지 않았다. --restricted 라 내용을 직접 읽지 못했다. `gates` 는 TASK-0c 워커가 CIC-0001 다섯 줄과 글자까지 같다고 확인해 `impl/TASK-0c.md` 에 적었다. allowlist 가 아래 명령을 받는지는 확인하지 못했다. V 가 쓰는 명령 접두는 다음과 같다.
  - `node apps/web/scripts/`(재생성·덤프). 앞 에픽 TASK-0d 는 이 접두가 없어 두 번 멈췄다.
  - `corepack pnpm exec vitest run test/`·`… run apps/`·`… run packages/`, `corepack pnpm test test/acceptance integration_test/acceptance`
  - `corepack pnpm --filter @crossfate/web release:build`
  - `git grep`·`git worktree`·`git diff`·`git log`·`cmp`
  - `~/.ai-config/rust-bin/` 의 `aic-gate-verify run`·`aic-seo-static`·`aic-ui-lint`·`aic-web-shot`
- 명령 이름: ADR 과 테스트 계획의 `tsx <경로>` 는 저장소에 `tsx` 가 없어 모두 `node <경로>` 로 바꿔 적었다. 인자는 같다.
- ADR-0079 와 실제 코드가 다른 점과 계획의 처리
  - `typeKeyOf` 의 첫 인자는 소축 값 묶음이 아니라 판정 배열이다. 첫 인자를 지키고 둘째 선택 인자만 더한다(TASK-0a).
  - 재생성 스크립트는 앞 에픽이 바꿔 종료 코드 3(앞 에픽 덤프와 다름)을 갖는다. 그대로 두면 새 가르는 값에서 늘 멈춘다. 그 견줌은 옛 규칙으로 돌린다(TASK-1 N절).
  - 유형이 바뀌는 공유 표본은 새 가르는 값을 알아야 고른다. 그래서 가르기 순수 함수를 TASK-0a 가 먼저 구현한다. 운영 상수는 TASK-1 까지 옛 값이다.
- 합격선 위험: AC-type-variety-001 의 네 조건은 TASK-0a V5 가 먼저 잰다. 못 넘으면 ADR-0079 2.9 대로 CR 이다. 인수 시험을 쓰기 전에 드러난다. 상류가 미리 잰 가장 큰 유형은 11.75% 라 여유가 0.25%p 뿐이다. 이 계획 세션은 그 값을 다시 재지 않았다.

### 사람 대기

1. 공유 그림 기준(`share-image-baseline.json`)은 고정 Docker 이미지에서만 뽑힌다. 워커 머신에 docker 가 없으면 사람이 TASK-1 머지 뒤 `node apps/web/scripts/dump-share-image-baseline.ts` 로 뽑아 커밋한다. 그동안 앞 에픽의 그 시험은 red 다. task 는 멈추지 않는다.
2. 운영 배포 전 운영자 확인(PRD N절). S6 가 `TYPE_VARIETY_IMPACT` 줄과 artifact 를 보인다. ADR-0079 2.1 의 두 한계도 함께 보인다.
3. 배포 뒤 확인(ADR-0079 N절). Q-type-variety-01 은 사람 답 없이 추천안을 골랐다. 사람이 그 가정과 두 한계를 받아들이는지 본다. 한계는 12,000건에서 가장 큰 유형이 12.01% 인 것과 규칙을 고를 때 점검 표본 B 도 본 것이다. task 는 이 답을 기다리지 않는다.

### 열린 점

1. 앞 에픽 인수 시험의 남은 기대값: 유형 키에 매인 것은 TASK-0d 가 미리 고친다. 재생성 뒤에야 드러나는 QA 소유 시험의 실패는 TASK-1 V8·TASK-2 V7 표에 모인다. 표에 줄이 있으면 허브가 QA task 를 더한다. 묶음 상한에 닿아 지금 계획에는 빈 task 로 두지 않았다.

### 상류 확인 요청

1. A~D 영역의 머리말 방향: 유형 글자는 새 가르는 값으로 갈리고 영역 머리말은 영역 평균 0 으로 갈린다. ADR-0079 2.2 는 E 만 맞추라고 정했다. 그래서 유형 이름은 한쪽인데 그 영역 머리말은 다른 쪽인 결과가 생길 수 있다.
   - (가) 지금 계획대로 E 만 맞춘다. 머리말은 그 사람의 실제 기울기를 그대로 말한다.
   - (나) A~D 머리말도 가르는 값으로 맞춘다. 결과 문장이 더 많이 바뀌고 ADR 을 고쳐야 한다.
   - 제안 표지: `[S3]`. 권하는 답은 (가)다. TASK-1 이 갈리는 비율을 재어 적으므로 그 수를 보고 다음 증분에서 정할 수 있다.
2. MET-type-variety-02 분자의 매개변수 거르기는 ADR-0079 상류 확인 요청 1 에 그대로 열려 있다. 구현 task 는 이벤트를 바꾸지 않아 이 답을 기다리지 않는다.
