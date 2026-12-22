<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: manse-daily-taekil
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-manse-daily-taekil-001, REQ-manse-daily-taekil-002, REQ-manse-daily-taekil-003, REQ-manse-daily-taekil-004]
tested-by: [TC-manse-daily-taekil-001, TC-manse-daily-taekil-002, TC-manse-daily-taekil-003, TC-manse-daily-taekil-004, TC-manse-daily-taekil-005, TC-manse-daily-taekil-006, TC-manse-daily-taekil-007, TC-manse-daily-taekil-008, TC-manse-daily-taekil-009, TC-manse-daily-taekil-010, TC-manse-daily-taekil-011]
decided-by: [ADR-0071]
input-docs:
  - .planning/epics/manse-daily-taekil/brief.md
  - .planning/epics/manse-daily-taekil/context/TASK-1.md
  - .planning/epics/manse-daily-taekil/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 만세력·오늘의 일진·택일 계산과 글 표 구현

## 1. 목적

TASK-0a 스텁의 몸통과 글을 채워 인수 시험 TC-manse-daily-taekil-001~011 을 green 으로 만든다. 이번 증분의 REQ 넷을 이 task 하나가 모두 맡는다(ADR-0067).

- 연결되는 brief 능력 (Capability): REQ-manse-daily-taekil-001(만세력 표), 002(오늘의 일진과 하루 글), 003(택일과 손 없는 날), 004(규칙 글·참고 문장·금지 글)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 취합 디자인 에픽이 `packages/engines/src/date-tools` 의 순수 함수 넷으로 세 기능의 결과를 받아 그릴 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): TASK-0a 가 만든 새 파일만 고친다.
  - `packages/engines/src/lunar/solar-to-lunar.ts`(기존 `lunar/index.ts` 감싸기, 날짜별 결과 담아 두기)
  - `packages/engines/src/manse/table.ts`·`manse/types.ts`
  - `packages/engines/src/iljin/daily.ts`
  - `packages/engines/src/taekil/pick.ts`
  - `packages/engines/src/manse-texts/index.ts`(하루 글 100칸, 까닭 틀, 규칙 글 둘, 참고용 문장)
  - `packages/engines/src/date-tools.ts`(`MANSE_DAILY_TAEKIL_NEW_PATHS`)
  - 새 단위 시험 `packages/engines/src/{lunar,manse,iljin,taekil,manse-texts}/__tests__/*.test.ts`(새 파일, `MANSE_DAILY_TAEKIL_NEW_PATHS` 에 든다)
  - 구현 문서 `.planning/epics/manse-daily-taekil/impl/TASK-1.md`
- 구현 규칙은 `context/TASK-1.md` 1절(ADR 2절)과 5절(Source 에 맞춘 메모)이다. 시그니처는 TASK-0a 가 머지한 그대로 둔다.
- 글은 해요체 짧은 문장으로 짓는다. `FORBIDDEN` 낱말을 부분 문자열로도 담지 않는다(`사고방식` 같은 말도 피한다). 하루 글 칸마다 그 조합의 십신 한글 이름을 넣는다. 규칙 글과 참고용 문장은 `context/TASK-1.md` 4절 표지를 담는다.
- 명시적 제외 (non-goals):
  - 화면·라우트·지표 이벤트(취합 디자인 에픽).
  - `lunar-table.generated.ts`·생성 스크립트(기존 음력 변환을 쓴다).
  - 인수 시험과 고정 파일(`test/acceptance/`, QA 소유).
  - 보정 규칙(서머타임·경도·야자시)의 새 정의.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `packages/engines/src/` 의 기존 파일 전부와 `packages/engines/package.json`. 기존 엔진 시험과 fortune-calendar 시험의 기대값. 다른 에픽 인수 시험.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 없음. 운영 코드는 KASI 자료를 부르지 않는다.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다(CIC-0001 다섯 줄, 인수 시험 제외). 층: static·unit.
- [ ] V2: `~/.ai-config/rust-bin/aic-tc-preview` 로 본 TC-manse-daily-taekil-001~011 열하나가 모두 green 이고 skip 이 0 이다. 층: integration.
- [ ] V3: 새 단위 시험이 아래를 단언하고 V1 게이트 안에서 green 이다. 층: unit.
  - 택일 후보 차례가 「손 없는 날 먼저, 그다음 날짜 이른 순」 이고 다섯 날을 넘지 않는다.
  - 이사는 손 없는 날이 아닌 날을 고르지 않는다. 겁재·상관·편관의 날은 어느 목적에서도 고르지 않는다.
  - 성별이 있는 입력의 대운이 정확히 10줄이고 앞 8줄이 `computeSajuBirth(input).raw.luck` 과 같다.
  - `DAILY_TEXTS` 의 100칸마다 `TEN_GOD_LABEL_KO[그 조합의 십신]` 이 글 안에 있다.
  - `MANSE_DAILY_TAEKIL_NEW_PATHS` 가 새 디렉토리 넷·`manse-texts/`·`date-tools.ts` 아래 실제 파일 목록과 같다.
- [ ] V4: 순수성. `git grep -nE "Date\.now|new Date\(\)|fetch\(|process\.env|readFileSync" -- packages/engines/src/lunar/solar-to-lunar.ts packages/engines/src/lunar/types.ts packages/engines/src/manse/ packages/engines/src/iljin/ packages/engines/src/taekil/ packages/engines/src/manse-texts/ packages/engines/src/date-tools.ts` 가 시험 파일(`__tests__/`) 밖에서 0줄이다. 층: static.
- [ ] V5: `git diff --name-only epic/manse-daily-taekil...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. 기존 `packages/engines/src/` 파일·`packages/engines/package.json`·`test/acceptance/` 가 0줄이다. 층: static.

## N. Notes

- 멈춤 조건(사람이 정할 일이라고 ADR-0071 3절 Risks 가 정했다): TC-001 이 기존 `computePillars`·`sajuBirthPillars` 의 값과 고정 파일 `expected` 가 달라서만 red 면 기존 파일도 고정 파일도 고치지 않는다. 다른 표본 id 와 두 값을 `impl/TASK-1.md` 판정 요약에 적고 `needs_human` 으로 멈춘다.
- 기본 갈래: `branchTenGod` 는 TC-002 대로 지지 본기 천간으로 낸다. 기존 `stages[].tenGod`(지지 음양 기준)과 갈리는 지지를 판정 요약에 적는다(`context/TASK-1.md` 5절, 근거 ADR-0071 2절 2).
- 기본 갈래: 날짜 꼴이 틀리거나 달력에 없는 날은 `invalid_date`, 1900-01-01 앞이나 2100-12-31 뒤는 `out_of_range`, 택일 달 꼴이 틀리면 `invalid_month` 로 낸다(ADR-0071 2절 2, `impl/TASK-0a.md` 확인 표).
- 기본 갈래: 어떤 목적에서 2027년 모든 달·모든 일간 조합이 빈 결과면 TC-008 의 거짓 통과 막기가 red 다. 그때도 ADR 2절 4 표는 바꾸지 않는다. 계산 잘못을 먼저 찾고, 표대로인데도 빈 결과면 판정 요약에 조합을 적고 `spec_gap` 으로 멈춘다.
- 기본 갈래: TC-008 이 느리면 음력 변환과 일진을 날짜별로 담아 두어 줄인다. 시험 쪽 제한 시간은 QA 소유라 고치지 않는다.
- 남은 위험: 하루 글 100칸의 말맛과 겁주지 않는 정도는 금지 낱말 검사만으로 다 보지 못한다. 취합 디자인 에픽의 화면 검토가 다시 본다.
- stack_references: ~/.ai-config/stacks/nextjs/conventions.md
