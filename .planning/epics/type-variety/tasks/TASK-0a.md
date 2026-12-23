<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: type-variety
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
implements: []
tested-by: []
authors: []
decided-by: [ADR-0079]
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0a: 가르기 순수 함수·자기 칸 스텁·시험 도움·바꾸기 전 덤프 명령

## 1. 목적

인수 시험(TASK-0d)이 컴파일되고 assertion 으로 실패할 바탕을 만든다. 운영 결과는 한 값도 바꾸지 않는다. 바꾸기 전 덤프를 뽑는 명령도 여기서 만든다.

- 연결되는 brief 능력: REQ-type-variety-001~007 의 진입 웨이브(ADR-0079 6절·2.7·2.8).
- 끝나면: QA 가 스텁만 보고 인수 시험을 쓰고 덤프를 뽑을 수 있다. 새 가르는 값이 합격선을 넘는지 숫자로 먼저 안다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - 실제로 구현하는 것(값은 아직 옛 규칙이다)
    - `packages/axes/src/type-cuts.ts`: ADR-0079 6절의 함수와 상수 전부. `deriveDomainCuts` 는 2.1 「가르는 값 규칙의 셈」 여섯 단계를 끝까지 돈다. 출발 중앙값에서 멈추지 않는다.
    - `packages/axes/src/type-cuts.generated.ts`: `TYPE_DOMAIN_CUTS` 를 모든 영역 `{ cut: 0, tieTo: 'positive' }` 로 둔다. TASK-1 의 재생성이 덮어쓴다.
    - `packages/axes/src/keys.ts`: `typeKeyOf(verdicts, cuts = TYPE_DOMAIN_CUTS)`. 첫 인자는 지금 꼴(`readonly AxisVerdict[]`) 그대로다. `packages/axes/src/index.ts` 는 재수출만 더한다.
  - 타입 기본값을 돌려주는 스텁
    - `packages/engines/src/birth-cell.ts`, `packages/engines/src/newyear/ddi.ts` 의 `ipchunDdiOf`(null), `packages/engines/src/index.ts` 재수출.
    - `packages/narrate/src/birth-cell/index.ts`, `packages/narrate/src/index.ts` 재수출.
    - `apps/web/components/result-layout/ResultBody.tsx`: 선택 prop `birthCell?: BirthCellView | null` 의 타입만 더한다. 그리지 않는다.
  - 시험 도움과 명령
    - `apps/web/test-support/type-variety-base.ts`, `apps/web/test-support/type-variety.ts`(ADR-0079 6절 목록 전부).
    - `apps/web/scripts/dump-type-variety-base.test.ts` 와 그것을 부르는 `apps/web/scripts/dump-type-variety-base.ts`.
    - `apps/web/scripts/dump-readings.ts`: `--sample type-variety-b`.
  - `.planning/epics/type-variety/impl/TASK-0a.md`(구현 문서, 확인 기록)
- 명시적 제외: `TYPE_DOMAIN_CUTS` 를 새 값으로 채우기와 재생성 스크립트 변경(TASK-1). 칸 계산·칸 글·화면에 그리기(TASK-2). `test/`·`integration_test/`(QA). `.github/`(인프라). `ultra.config.json`.
- 건드리면 회귀 나는 것: 모든 결과의 유형 키와 문장, 앞 에픽 바꾸기 전 덤프, `computeDdi` 의 반환값, `findClockReads` 검사.

## 3. 의존성

- 선행 task: _N/A_
- 외부 자원·결정: 없음. 네트워크를 쓰지 않는다.

## 4. 검증 기준

- [ ] V1: 단위 시험 `packages/axes/src/__tests__/type-cuts.test.ts` 가 다음을 단언하고 통과한다. `domainSideOf` 의 큼·작음·같음(차이 1e-9) 세 갈래, `timingLetterDirection` 의 세 순서(모두 0 이상, 모두 0 미만, 섞임), `medianOf` 의 짝수·홀수 개, `effectiveTypeCount` 가 고른 32유형에서 32 이고 한 유형에서 1 인 것. 작은 지어낸 표본에서 옮길 후보가 없으면 `deriveDomainCuts` 가 출발값을 그대로 내는 것도 단언한다. 점검 표본 A 를 쓰는 단언은 `apps/web/test-support/__tests__/type-variety-cuts.test.ts` 에 둔다(표본 도움이 `apps/web` 에 있다). 거기서 넷을 단언한다. 두 번 부른 값이 같다. 한 영역 이상이 출발 중앙값에서 옮겼다. 다섯 영역 모두 작은 글자가 540건 이상이다. 표본 A 의 실효 유형 수가 출발보다 크다.
- [ ] V2: 결과가 그대로다. 점검 표본 B 1,200건에서 `typeKeyOf(verdicts)` 가 이 task 전 본문(`side >= 0`)을 시험 안에 옮긴 함수와 모두 같다는 단위 시험이 통과한다. `node apps/web/scripts/regenerate-reading-data.ts --check` 가 종료 코드 0 이다.
- [ ] V3: ADR-0079 6절에서 이 task 범위인 심볼이 모두 내보내진다. 내보내기 시험 `apps/web/test-support/__tests__/type-variety-exports.test.ts` 가 심볼마다 있음을 단언한다. 같은 시험이 `auditSampleA()` 1,200건(시각 있음 900·없음 300)과 `auditSamplesDisjoint()` 0 을 단언한다.
- [ ] V4: `node apps/web/scripts/dump-type-variety-base.ts --base-commit <지금 HEAD 40자> --out <임시 파일>` 을 두 번 돌려 두 파일을 `cmp` 로 견주면 같다. 파일에 `sampleB` 1,200건, `typePagePaths` 32개, `resultPages` 34건, `legacyShares` 개인 12·그룹 10·궁합 10건이 있다. 종류마다 유형 키가 바뀌는 입력이 셋 들어 있다.
- [ ] V5: 합격선 미리 재기. 점검 표본 A 로 `deriveDomainCuts` 를 부르고 점검 표본 B 에 `typeKeyOf(verdicts, <그 값>)` 을 적용한 수를 구현 문서와 PR 본문에 적는다. 적을 수는 영역별 `cut`·`tieTo`, 나온 유형 수, 실효 유형 수 전후, 가장 큰 유형 비율, 영역별 작은 글자 비율이다. 영역별 출발 중앙값과 표본 A 의 실효 유형 수 전후도 적는다. 미리 잰 값(`context/TASK-0a.md` 2.1)과 다르면 차이를 적는다.
- [ ] V6: 평소 게이트에서 `dump-type-variety-base.test.ts` 는 건너뛴다. `corepack pnpm exec vitest run apps/web/scripts/dump-type-variety-base.test.ts` 의 결과가 skip 이고 파일을 쓰지 않는다(`git status --short` 에 새 덤프가 없다).
- [ ] V7: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 재계획(2026-12-23): 앞 워커는 영역 중앙값으로 가르다 가장 큰 유형 12.5% 로 멈췄다. 상류가 Q-type-variety-01 로 가르는 값 규칙을 바꿔 다시 연다. 합격선은 그대로다.
  - 앞 워커의 가지나 PR 이 남아 있으면 이어 쓴다. 고칠 것은 `deriveDomainCuts` 의 셈, 새 상수 둘(`CUT_GAIN_EPSILON`·`CUT_MIN_MINOR_SHARE`), `effectiveTypeCount` 의 더하는 차례, 그 단위 시험이다. 함수의 인자와 반환 꼴은 그대로다.
  - 「바뀌는 입력」 은 새 값으로 다시 고른다. 중앙값 판으로 고른 목록이나 덤프는 쓰지 않는다.
  - 구현 문서의 V5 수도 새로 잰 값으로 바꾼다. TASK-0d 가 그 값을 읽는다.
- 미리 잰 값과 다른 `cut` 이 나오면 셈이 ADR-0079 2.1 과 다른지부터 본다. 셈이 2.1 과 같고 합격선을 넘으면 잰 값으로 진행하고 차이를 구현 문서에 적는다(2.1 「규칙을 돌려 얻는다」). 미리 잰 값을 코드나 시험에 박지 않는다.
- 셈의 비용: 후보마다 표본 A 전체를 다시 센다. 영역 값은 한 번만 셈하고 바꾸지 않는 네 영역의 글자는 다시 쓴다.
- 가르기 함수를 스텁으로 두지 않는 까닭: 테스트 계획 TC-type-variety-012 는 「유형 키가 바뀌는 입력」 을 덤프를 뽑을 때 고르라고 한다. 그 입력은 새 가르는 값을 알아야 고를 수 있다. 순수 함수만 먼저 맞게 두고 운영 상수는 옛 값으로 둔다. TC-type-variety-001~004 는 상수와 재생성이 옛 그대로라 red 다.
- 바뀌는 입력 고르기: `typeKeyOf(verdicts, deriveDomainCuts(<표본 A 의 subAxes>))` 와 `typeKeyOf(verdicts)` 가 다른 점검 표본 B 를 번호 순으로 고른다. 앞 셋을 쓰되 그룹·궁합에서는 남는 사람과 겹치지 않는 표본에서 고른다(`apps/web/scripts/dump-reading-base.ts` 의 `planShares` 와 같은 방식).
- 옛 규칙과 끝자리: 영역 값이 부동소수 오차로 0 바로 아래인 표본이 있으면 `tieTo` 규칙이 옛 본문과 다른 글자를 낸다. 기본 갈래: `cut` 이 0 이고 `tieTo` 가 `positive` 인 영역은 허용 폭 없이 옛 본문(`>= 0`)으로 가른다. V2 가 이것을 본다. 근거는 ADR-0079 2.1 의 「바꾸기 전 규칙은 `ZERO_DOMAIN_CUTS` 로 남긴다」 다.
- 덤프 명령에 환경값 접두를 붙이지 않는다. `dump-type-variety-base.ts` 가 자식 프로세스 환경에 `TYPE_VARIETY_CAPTURE_BASE=1`·`TYPE_VARIETY_BASE_COMMIT`·출력 경로를 넣고 vitest 로 `dump-type-variety-base.test.ts` 를 돌린다. `--out` 기본값은 `test/acceptance/type-variety/fixtures/base-dump.json` 이다. 이 task 는 그 기본 경로에 쓰지 않는다(QA 소유).
- 결과 페이지 관측 도움: `resultPageObservation` 은 `renderPersonalResultHtml`(`apps/web/test-support/reading-calendar.ts`)과 앞 에픽 이벤트 시험의 gtag 관측 방식을 다시 쓴다. `vi.mock` 은 도움 모듈에서 끌어올려지지 않는다. 필요한 모듈 대체 목록은 도움 파일 머리 주석에 적어 시험 파일이 그대로 옮기게 한다.
- `type-variety-base.ts` 는 바꾸기 전 커밋에도 있던 공개 함수만 부른다. 유형 키가 바뀌는 입력을 고르는 셈만 예외이고 `type-variety.ts` 에 둔다.
- 멈춤: V5 가 합격선(32유형 모두, 실효 유형 수 20 이상, 가장 큰 유형 12% 이하, 영역마다 작은 글자 40% 이상) 가운데 하나라도 못 넘으면 `BLOCK_REASON=needs_human` 으로 멈추고 수를 이유에 적는다. ADR-0079 2.9 가 「S4 가 멈추고 CR 을 올린다」 고 정했다. 시험 기준이나 규칙을 바꿔 맞추지 않는다.
- 기본 갈래: `SOLAR_TERM_TABLE` 이 1920~2029년을 다 덮지 않아도 표를 넓히지 않는다. `solarTerms.ts` 의 `jieEntry` 가 표 밖 해를 태양 황경으로 셈한다. 덮는 범위만 구현 문서에 적는다(ADR-0079 2.3 의 확인 몫).
- 기본 갈래: D1 표나 OG 이미지 캐시에 유형 키·유형 이름을 저장하는 칸이 있으면 고치지 않고 표와 칸 이름을 구현 문서에 적는다. TASK-1 이 그 기록을 읽는다(ADR-0079 N절).
- 외부 실행기 `tsx` 는 저장소에 없다. ADR 과 테스트 계획의 `tsx <경로>` 는 모두 `node <경로>` 로 읽는다.

### blocked 사유 (2026-12-23)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 가장 큰 유형 비율 12.5%(150/1,200)로 합격선 12% 미달. 유형 32개, 실효 유형 수 22.87, 작은 글자 비율 A 49.58·B 49.00·C 49.92·D 49.67·E 49.75%는 통과. ADR-0079 2.9 의 CR 필요 · 세션 4a26d1be-4c3d-442e-87d3-9568e450588b · 기록: ultra_run_one (2026-12-23)
