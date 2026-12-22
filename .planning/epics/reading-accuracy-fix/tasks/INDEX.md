<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: active
epic-key: reading-accuracy-fix
input-docs:
  - .planning/epics/reading-accuracy-fix/brief.md
related: [ADR-0073]
supersedes: null
superseded-by: null
---

# reading-accuracy-fix — Task Index

## 1. 개요

시기 영역 소축의 부호를 한 뜻으로 맞춘 값 하나가 유형 키와 시기 문장을 함께 정하게 한다. 지지 십신 음양·태국 수요일 밤·달 황경을 기존 함수 안에서 고친다. 유형 자료·세부형 표·시기 보정·골든을 재생성 스크립트 하나로 다시 만들고 영향을 숫자로 보고한다(PRD REQ-001~007, ADR-0073). 화면과 지표 이벤트는 바꾸지 않는다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
~/.ai-config/rust-bin/aic-task-index-sync sync reading-accuracy-fix     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify reading-accuracy-fix   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 새 심볼 스텁·시험 도움·바꾸기 전 덤프 스크립트와 Source 확인 기록 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~020 과 fixture 다섯 | todo | TASK-0a | 7 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 시기 부호 맞춤·문장 맞춤·세 계산 고치기와 재생성 스크립트 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 앞 에픽 인수 시험 기대값 맞추기와 통합 흐름 확인 | todo | TASK-1 | 6 |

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

TC 배치와 AC 커버리지:

| AC | TC | 쓰는 task(authors) | green 으로 만드는 task(tested-by) |
|---|---|---|---|
| AC-reading-accuracy-fix-001 | 001, 002(baseline) | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-002 | 003 | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-003 | 004, 005(baseline) | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-004 | 006, 007(baseline) | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-005 | 008, 010(baseline) | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-006 | 011, 012, 017~020(baseline, EVT-01~04) | TASK-0d | TASK-1 |
| AC-reading-accuracy-fix-007 | 009(baseline), 013, 014 | TASK-0d | TASK-1, TASK-2(009) |
| AC-reading-accuracy-fix-008 | 015, 016(baseline) | TASK-0d | TASK-1, TASK-2(016) |

## N. Notes

- 2026-12-22 S4a 엔지니어 반복 1 에서 썼다. 직전 findings 없음.
- 이 세션은 worktree 의 Source 를 읽었다. ADR-0073 과 테스트 계획이 추정한 이름과 실제 이름의 대응은 `context/TASK-0a.md` 1절이다. 바뀐 것: 태국 요일 키(`wedNight` 등), 한글 천간·지지, 음양 「양」/「음」, `typeKeyOf` 가 verdict 배열을 받는다, `branchTenGod`·`thaiDayKeyOf` 는 새로 만든다, 문장 코드가 아직 없다, 저장소에 tsx 가 없어 CLI 는 `node apps/web/scripts/<이름>.ts` 다. E 영역 소축 셋과 부호 뜻은 ADR 2.1 표와 맞았다.
- TASK-0b 를 두지 않았다(ADR-0069). 인수 시험 경로(`test/acceptance/**`)가 QA 소유라 인수 시험은 QA task TASK-0d 가 쓰고 TC 스물을 `authors` 로 가진다. TASK-0a 는 스텁과 시험 도움만 쓴다(앞 에픽 epic-20261220 과 같은 꼴).
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0073 7절은 workflow 를 바꾸지 않는다.
- `plan-infra-07`: CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 시험을 뺀다. 모든 task 의 CIC-0001 V 가 그 다섯 명령이다.
- 바꾸기 전 덤프(ADR-0073 2.7 과 다르게 간 것): ADR 은 epic root 커밋을 체크아웃해 덤프 스크립트를 옮겨 돌리라고 했다. 이 계획은 TASK-0a 가 결과 값을 한 글자도 바꾸지 않게 하고(TASK-0a V2 의 골든 두 파일 diff 0, 세부형 `--check`) TASK-0d 가 TASK-0a 머지 뒤 에픽 머리에서 덤프를 뽑는다. 값은 epic root 와 같고 워커가 다른 커밋을 체크아웃할 일이 없다. `baseCommit` 은 그 머리 커밋이다.
- 구현 task 를 둘로 나눈 까닭: 역할이 다르다. TASK-1 은 엔지니어, TASK-2 는 앞 에픽 인수 시험(QA 소유)을 고치는 QA 다. 엔지니어 일(엔진 셋·축·문장·재생성)은 재생성이 모든 계산 고침 뒤에 한 번 돌아야 해서 한 task 로 묶었다. 나누면 재생성 자료와 골든을 두 task 가 차례로 다시 뽑는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽이 이미 두었고 이 증분은 바꾸지 않는다(PRD 3·4·5절, ADR-0073 2.11). 따로 task 를 두지 않았다. 이벤트 TC 017~020 은 TASK-0d 인수 시험에 있다(`plan-qa-06`). 통합 흐름 task TASK-2 의 V5·V6 이 `aic-seo-static`·`aic-ui-lint` 0건을 본다.
- 빌드 확인: `release:build` 는 측정 ID 가 없으면 멈춘다(앞 에픽 확인). `gates` 마지막 줄에 `release.json` 의 `build.command` 를 두는 규칙(sdlc-plan 처리 절차 4)은 게이트를 늘 red 로 만들 수 있어 사람이 정본에서 정한다. task V 는 `corepack pnpm --filter @crossfate/web cf:build` 로 본다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새 연동이 없다. 배포는 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. Swiss Ephemeris·만세력·태국 출처는 기준값을 한 번 뽑는 데만 쓰고 저장소·빌드·운영이 부르지 않는다.
- 사람 대기:
  1. 기준값(S4b TASK-0d 전에): `.planning/epics/reading-accuracy-fix/context/reference/` 에 아래를 두면 TASK-0d 가 숫자를 그대로 옮긴다. 없으면 TASK-0d N절 기본 갈래로 나아가고 `source` 칸에 미대조를 정직하게 적는다.
     - `moon-longitudes.json`: 테스트 계획 2.2 의 고른 시각 240개와 경계 근처 12개 이상의 달 황경. Product `references/accuracy-audit-20261222/tools/ref.py`(Swiss Ephemeris)로 뽑는다. 꼴은 `{ "source": "<도구와 판>", "extractedAt": "YYYY-MM-DD", "values": [{ "utc": "<ISO>", "moon": <도> }, …] }`. 없으면 TASK-0d 가 Meeus 47장 주기항 전부로 뽑는다.
     - `saju-branch-ten-gods.md`: 공개 만세력 대조(이름·주소·날짜·다른 칸). 다른 칸이 있으면 PRD CR 이다.
     - `thai-day-boundaries.md`: 태국 출처(이름·주소·날짜)와 관례 (가) 모든 요일 06:00 / (나) 수요일 밤만 06:00.
  2. 영향 보고 artifact: ADR-0073 7절은 CIC-0002 가 `apps/web/test-results/reading-regen-impact.json` 을 artifact `reading-regen-impact` 로 올린다고 적었으나 같은 절이 「workflow 를 바꾸지 않는다」 고도 적었고 지금 `ci.yml` 에 그 단계가 없다. 이 계획은 workflow 를 고치는 인프라 task 를 두지 않았다. 운영자 확인 자료는 TASK-1 V4 가 PR 본문에 옮긴 `READING_REGEN_IMPACT` 줄과 그 명령으로 언제든 다시 만드는 파일이다. artifact 단계가 꼭 필요하면 인프라 task 하나를 더하는 재계획이 필요하다.
  3. 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/.sdlc/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크다. 이 세션은 `--restricted` 라 정본을 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). ADR-0073 N절은 정본 `gates` 가 CIC-0001 다섯 줄이라고 적었다. 사람이 정본에서 아래를 확인한다.
     - `allowlist`: 이 에픽 task V 가 부르는 명령 접두. `Bash(node apps/web/scripts/:*)`(덤프·재생성·세부형 `--check`), `Bash(node test/acceptance/reading-accuracy-fix/tools/:*)`(TASK-0d 의 달 기준값 기본 갈래), `Bash(corepack pnpm exec vitest run test/:*)`·`Bash(corepack pnpm exec vitest run apps/:*)`, `Bash(corepack pnpm test test/acceptance integration_test/acceptance:*)`, `Bash(corepack pnpm --filter @crossfate/web cf:build:*)`, `Bash(git grep:*)`, `Bash(git cat-file:*)`, `Bash(cmp:*)`, `Bash(~/.ai-config/rust-bin/aic-seo-static:*)`, `Bash(~/.ai-config/rust-bin/aic-ui-lint:*)`.
     - `bundle_gates`·`related_gate`(vitest 저장소 기본, ADR-0060): 없으면 `bundle_gates` 에 `corepack pnpm test --exclude '**/acceptance/**'`·`corepack pnpm build`, `related_gate` 에 `corepack pnpm exec vitest run --changed {base} --passWithNoTests --exclude '**/acceptance/**'`.
     - `tc_runners`: 이 에픽 TC 는 저장소 루트 vitest 하나로 돈다. 에뮬레이터·준비 빌드가 없어 새 항목이 필요 없다.
  4. 상류 확인 요청(이 계획이 막히지는 않는다): ADR-0073 N절 1(MET-01 분자를 `value = yes` 로 거르는 칸이 analytics-spec 에 없다, 제안 `[S0]`), 테스트 계획 N절 1(만세력 대조, `[S0]`)·2(태국 관례, `[S3]`).
  5. `owns.qa.snapshots`: TASK-1 이 앞 에픽 렌더 스냅숏(`test/acceptance/e2-e3-54-23/__golden__/extract/*` 등)을 다시 뽑으려면 Product `pipeline.yaml` 에 이 키와 glob 이 있어야 한다. 이 세션은 Product `pipeline.yaml` 을 읽지 못했다. 키가 없으면 「`owns.qa.snapshots` 에 스냅숏 glob 을 더한다」 가 열린 점이고, 그동안 그 스냅숏은 TASK-2 가 다시 뽑는다.
  6. 운영 배포 전 운영자 확인(PRD N절): S6 가 TASK-1 PR 본문의 영향 보고 줄을 보이고 확인받은 뒤 운영에 낸다.
- 남은 위험:
  - 달 식은 D 자리를 바로잡아도 0.214 sin 2M′ 등 빠진 항 때문에 최대 오차가 0.5도 근처일 수 있다. 넘으면 TASK-1 이 ADR 2.5 대로 멈추고 CR 을 올린다.
  - 부호를 맞추면 유형 분포가 바뀌어 시기 보정이 32 유형을 못 낼 수 있다. 그때 재생성이 종료 코드 2 로 멈춘다(ADR-0026 2.6 절차 4).
  - TASK-1 이 크다(계산 셋·축·문장·재생성). batch 를 엔진 → 축·문장 → 재생성으로 나눠 커밋한다.
  - 지지 십신 고침이 병행 에픽 manse-daily-taekil(ADR-0071)의 대조 시험 기대값을 바꿀 수 있다. 먼저 머지된 쪽 기준으로 다른 쪽이 다시 뽑는다(ADR-0073 3절).
  - TC-003·011·012 가 1,200건 × 두 로캘을 운영 경로로 돌아 인수 job 시간이 는다.
  - 문장 코드 체계가 아직 없어 TASK-0a 가 정한다. TASK-0d 분류표와 TASK-1 코드 쪽 표가 같은 코드를 쓰는지는 TC-003 이 본다.
