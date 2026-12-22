<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: reading-accuracy-calendar
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
related: [ADR-0080]
supersedes: null
superseded-by: null
---

# reading-accuracy-calendar — Task Index

## 1. 개요

태국 세 요일 피할 색을 출처 표로, 음력 초하루를 삭 세계시로, 한국 출생지·빈 출생지의 출생 순간을 한국 시계 이력으로 정한다. 일주·시주는 경도 평균태양시와 자정 기준·23시 다음 날 자시로 낸다. 개인 결과 화면에 계산 기준 문구 하나를 더하고 재생성 스크립트가 갈래별 영향을 보고한다(PRD REQ-001~006, ADR-0080). 입력 칸·새 화면·새 지표 이벤트는 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync reading-accuracy-calendar     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify reading-accuracy-calendar   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 17개와 fixture 다섯(바꾸기 전 덤프 포함) | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 태국 출처 표·음력 삭 세계시·한국 시계 이력·경도 평균태양시·23시 규칙·계산 기준 문구·갈래별 재생성 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 앞 에픽 인수 시험의 바뀐 기대값 맞춤과 통합 흐름 확인 | todo | TASK-1 | 5 |

## 3. 실행 순서

```
TASK-0a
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
| AC-reading-accuracy-calendar-001 | 001, 002 | TASK-0d | TASK-1 |
| AC-reading-accuracy-calendar-002 | 003 | TASK-0d | TASK-1 |
| AC-reading-accuracy-calendar-003 | 004, 005 | TASK-0d | TASK-1 |
| AC-reading-accuracy-calendar-004 | 006, 008 | TASK-0d | TASK-1 |
| AC-reading-accuracy-calendar-005 | 009, 010, 014, 015, 016, 017 | TASK-0d | TASK-1 |
| AC-reading-accuracy-calendar-006 | 007, 011, 012, 013 | TASK-0d | TASK-1, TASK-2 |

EVT-01~04 를 `observes` 로 잇는 TC-014~017 은 TASK-0d 인수 시험에 든다.

## N. Notes

- 2026-12-22 S4a 엔지니어 반복 1 에서 썼다. 직전 findings 없음. questions.md 는 비어 있다.
- 에픽 시작 커밋: `b1dddedb`(계획 시점 `epic/reading-accuracy-calendar` 머리). TASK-1·TASK-2 의 회귀 대조 기준이다.
- 진입 웨이브: TASK-0a(엔지니어 스텁)와 TASK-0d(QA 인수 시험). 인수 시험 `test/acceptance/**` 가 QA 소유라 TASK-0a 와 나눴다(앞 에픽 reading-accuracy-fix 와 같은 나눔). TASK-0d 는 TASK-0a 의 덤프 스크립트로 바꾸기 전 덤프를 뽑아야 해서 TASK-0a 에 기댄다.
- 구현 task 를 둘로 나눈 까닭: 맡는 역할이 다르다. TASK-1 은 제품 코드(엔지니어), TASK-2 는 바뀐 값 때문에 깨지는 앞 에픽 인수 시험(QA 소유)이다. 엔지니어 PR 이 QA 시험을 고치면 `scope_violation` 이다. TASK-2 는 이 에픽 TC 를 `authors` 로 갖지 않아 `tc_rewritten_after` 에 걸리지 않는다.
- TASK-0c 없음: 저장소에 CI(`.github/workflows/ci.yml` CIC-0001·CIC-0002)가 있다. ADR-0080 7절은 workflow 를 바꾸지 않는다.
- 웹 venture 기본 task(SEO·지표 동의·바닥 법적 링크): 앞 에픽들이 이미 만들었고 이 에픽은 주소·이벤트·바닥 링크를 바꾸지 않는다(PRD 4·5절, ADR-0080 2.12). 그래서 새 task 를 두지 않고 마지막 task(TASK-2) V4 에서 `aic-seo-static`·`aic-ui-lint` 0건과 운영 빌드를 확인한다.
- `ultra.config.json`: 작업 디렉토리 루트에 이미 있다(Source 루트 정본으로 이어진 심볼릭 링크). 이 세션은 고치지 않았고 --restricted 라 내용을 읽지 못했다. ADR-0080 N절은 그 `gates` 가 CIC-0001 다섯 줄과 같다고 적었다.
- S4a 판단(ADR-0080 이 TASK-0a 로 넘긴 확인 가운데 계획에 걸린 것):
  - 출생지 판정: `place.country === 'KR'` 은 한국, `place` 없음은 빈 출생지(lat·lon 이 서울 기본값이어도), 그 밖은 해외.
  - 바꾸기 전 기둥 시각은 입력 시계가 아니라 `standardCivil`(입력 시계 − `dstMinutes`)이다. ADR-0080 2.7 이 허락한 대로 `NO_CORRECTIONS` 줄을 그 시각으로 재정의했다(`context/TASK-0a.md` 2절).
  - 지금 23시대 시주 천간은 그날 일간이다. 그래서 `late_zi_rule` 을 끈 값은 `'same_day'` 다.
  - 음력 변환은 세 진입점이 한 계산(`lunar/index.ts`)과 생성 표 하나에 기댄다. 계산을 고치고 생성 표를 다시 뽑는다.
  - Source `KR.json` 의 부산·제주시 좌표가 테스트 계획 가정과 달라 경도 표의 기대 기둥 시계 초만 다시 셈했다(`context/TASK-0d.md` 2.3). 입력 분과 간지는 그대로다.
  - 저장소에 tsx 가 없어 스크립트는 `node apps/web/scripts/<이름>.ts` 로 돈다.

### 사람 대기

1. 음력 기준값 원본: 사람이 KASI 음양력 API(Keychain `KASI_SERVICE_KEY`)에서 테스트 계획 1.3 의 뽑는 법대로 뽑아 `.planning/epics/reading-accuracy-calendar/context/reference/kasi-lunar-months.json` 에 둔다. TASK-0d 가 claim 되기 전에 있어야 한다. 없으면 TASK-0d 가 `needs_human` 으로 멈춘다.
2. CIC-0002 에 `reading-regen-impact` artifact 단계가 없다(ADR-0080 7절과 다르다). `.github/` 는 인프라 소유라 이 계획은 task 를 두지 않았다. S6 운영자 확인 자료는 TASK-1 PR 본문의 `READING_REGEN_BRANCHES` 줄로 대신한다. artifact 가 필요하면 인프라 task 를 더한다.
3. 정본 `ultra.config.json` 대조: allowlist 가 task V 명령을 받는지 본다. `Bash(node apps/web/scripts/:*)`, `Bash(corepack pnpm exec vitest run apps/web/test-support/:*)`, `Bash(corepack pnpm test test/acceptance:*)`, `Bash(corepack pnpm --filter @crossfate/web release:build:*)`, `Bash(git worktree:*)`, `Bash(git grep:*)`, `Bash(cmp:*)`, `Bash(gh pr list:*)`, `aic-seo-static`·`aic-ui-lint` 이다. `ultra_config_check` 경고가 나면 그 줄을 더한다.
4. 상류 확인 요청 두 건(답이 오기 전까지 계획은 기본값으로 간다):
   - ADR-0080 N절 1: MET-reading-accuracy-calendar-01 분자의 매개변수 거르기. 제안 표지 `[S0]`, 권하는 답 (가).
   - 테스트 계획 N절 1: 23시대 시주 천간 `next_day`·`same_day`. 제안 표지 `[S3]`. 기본 `next_day`.
5. release.json 의 `adr` 칸이 `ADR-9002`(옛 임시 번호)다. 결정 기록은 ADR-0080 이다. S6 전에 Product 쪽에서 고친다.
6. 운영 배포 전 운영자 확인: S6 가 재생성 보고(TASK-1 V3)를 운영자에게 보이고 확인받는다(PRD N절).

### 남은 위험

- TASK-0d·TASK-1 의 출처 원문(tzdb·Wongnai·DateDB)은 워커가 열지 못할 수 있다. 그때는 테스트 계획 표를 출처 칸과 함께 옮기고 PR 에 「원문 미대조」 를 적는다.
- 1954~1961 음력이 540·510분 어느 쪽으로도 기준값과 맞지 않으면 TASK-1 이 멈추고 CR 이 돈다(ADR-0080 2.4).
- 다시 뽑는 유형 자료와 골든이 앞 에픽 인수 시험 여럿의 기대값을 바꿀 수 있다. TASK-1 V6 표와 TASK-2 가 받는다.
