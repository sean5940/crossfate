<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-23
last-reviewed: 2026-12-23
status: todo
epic-key: type-variety
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-type-variety-001, REQ-type-variety-002]
tested-by: [TC-type-variety-001, TC-type-variety-002, TC-type-variety-003, TC-type-variety-004, TC-type-variety-008]
authors: []
decided-by: [ADR-0079]
input-docs:
  - .planning/epics/type-variety/brief.md
  - .planning/epics/type-variety/context/TASK-1.md
  - .planning/epics/type-variety/context/TASK-0a.md
  - .planning/epics/type-variety/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 영역 글자를 새 가르는 값으로 가르고 유형 자료를 다시 뽑아 영향 보고를 낸다

## 1. 목적

한쪽에 몰린 32유형을 고르게 나눈다. 재생성 스크립트가 점검 표본 A 에 가르는 값 규칙(ADR-0079 2.1)을 돌려 나온 값을 상수로 쓴다. 유형 키·시기 제목·시기 문장이 그 상수를 함께 읽는다. 바뀐 자료는 스크립트로만 다시 뽑는다.

- 연결되는 brief 능력: REQ-type-variety-001·002(ADR-0079 2.1·2.2·2.6).
- 끝나면: 모든 결과의 유형이 새 가르는 값으로 나온다. 운영자가 볼 영향 보고가 숫자로 나온다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - 가르기: `packages/axes/src/type-cuts.generated.ts`(재생성 출력), `packages/axes/src/index.ts`(`axesOfReadings` 의 선택 인자), `packages/axes/src/__tests__/keys.test.ts`.
  - 시기 방향 맞춤: `packages/narrate/src/timing-reconcile.ts`(`timingTitleDirection`), `packages/narrate/src/profile.ts`(E 영역 구획과 유형 키), `apps/web/server/result-view/result-reading.ts`(`reconcileTimingBand` 에 넘기는 방향과 유형 키).
  - 재생성: `apps/web/scripts/regenerate-reading-data.ts`, `apps/web/scripts/calibrate-timing.ts`(32유형 조건에 `ZERO_DOMAIN_CUTS`), `apps/web/test-support/reading-accuracy.ts`(견줌용 지문에 `cuts` 넘기기).
  - 재생성 출력: 시기 보정·설계 스펙·세부형 표·유형 페이지 자료·골든 둘.
  - 세부형 표에 매인 글: `packages/narrate/src/subtypes/`(표가 바뀐 유형만).
  - 앞 에픽 기준 파일: `apps/web/test-support/__fixtures__/` 의 `subtype-regression-base.json`·`legacy-subtype-results.json`·`share-image-baseline.json`.
  - 위 파일의 단위 시험, `.planning/epics/type-variety/impl/TASK-1.md`(구현 문서)
- 명시적 제외: 자기 칸 계산·글·화면(TASK-2: `packages/engines/`, `packages/narrate/src/birth-cell/`, `ResultBody.tsx`, 결과 페이지). `test/`·`integration_test/`(QA). `.github/`(인프라). 시기 보정 규칙, 유형 이름, 유형 페이지 주소.
- 건드리면 회귀 나는 것: 맞춘 시기 소축이 모두 한쪽일 때의 글자(AC-reading-accuracy-fix-001), 시기 제목과 시기 문장의 방향 일치(TC-reading-accuracy-fix-003), `READING_REGEN_IMPACT`·`READING_REGEN_BRANCHES` 두 줄과 종료 코드 0·1·2·3, 공개 주소 목록, 시계 읽기 검사.

## 3. 의존성

- 선행 task: TASK-0m(가르기 함수, 점검 표본, 바꾸기 전 덤프, 인수 시험).
- 외부 자원·결정: 공유 그림 기준은 고정 Docker 이미지에서만 뽑힌다. 없을 때의 길은 N절에 있다.

## 4. 검증 기준

- [ ] V1: `corepack pnpm exec vitest run test/acceptance/type-variety/distribution.test.ts` 에서 TC-type-variety-001·002 가 green 이다. 출력의 실효 유형 수 전후, 가장 큰 유형 비율, 영역별 작은 글자 비율을 PR 본문에 옮긴다.
- [ ] V2: 재생성 산출물을 커밋한 뒤 `node apps/web/scripts/regenerate-reading-data.ts --check` 가 종료 코드 0 이다. `corepack pnpm exec vitest run test/acceptance/type-variety/regeneration.test.ts` 에서 TC-type-variety-003·004 가 green 이다. `TYPE_VARIETY_IMPACT` 줄을 PR 본문에 그대로 옮긴다.
- [ ] V3: 시기 방향이 한 함수에서 나온다. `git grep -n "timingDirectionOf(" -- packages/narrate/src apps/web/server ':!*__tests__*'` 의 결과가 0 줄이다. 단위 시험이 점검 표본 B 1,200건에서 유형 키의 E 글자, `timingTitleDirection`, E 영역 머리말의 방향이 모두 같다고 단언한다. 부호가 섞인 표본이 한 건 이상 있다는 단언도 둔다.
- [ ] V4: `corepack pnpm exec vitest run test/acceptance/reading-accuracy-fix/timing.test.ts test/acceptance/reading-accuracy-calendar/regeneration.test.ts` 에서 에픽 시작 커밋 `3454320c` 에서 통과하던 시험이 모두 통과한다. 지문을 바꾼 덤프에 종료 코드 3 을 내는 시험이 그 안에 있다.
- [ ] V5: TC-type-variety-008 이 green 이다. `git diff --name-only epic/type-variety...HEAD -- apps/web/app` 이 빈 목록이다(주소를 더하거나 바꾸지 않았다).
- [ ] V6: 세부형 표가 바뀐 유형마다 구현 문서 표에 옛 가르는 소축·새 가르는 소축·다시 쓴 문장 코드가 있다. `corepack pnpm exec vitest run packages/narrate packages/axes` 가 실패 0 이다(에픽 시작 커밋의 같은 명령 결과를 함께 적는다).
- [ ] V7: 앞 에픽 기준 파일을 다시 뽑았다. `node apps/web/scripts/dump-subtype-regression.ts --check` 가 종료 코드 0 이다. `share-image-baseline.json` 은 다시 뽑았거나 N절 기본 갈래대로 PR 본문에 남겼다.
- [ ] V8: 회귀. `corepack pnpm test test/acceptance integration_test/acceptance` 의 실패를 `impl/TASK-0d.md` 의 시작 커밋 실패 목록과 견준다. 새 실패마다 이름·단언·원인을 PR 본문 표에 적는다. 표에서 TASK-2 몫 TC 와 공유 그림 기준 밖의 제품 결함은 0 건이다.
- [ ] V9: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md

- 순서: 재생성 스크립트에 가르는 값 단계를 더하고 V1 의 수부터 본다. 그다음 세부형 글을 쓴다. 기준 파일(V7)은 맨 마지막에 뽑는다.
- 가르는 값은 TASK-0a 의 `deriveDomainCuts` 를 부르기만 한다. 규칙을 다시 짜거나 미리 잰 값을 옮겨 적지 않는다. `impl/TASK-0d.md` 가 그 함수의 셈이 2.1 과 다르다고 적었으면 이 task 가 `packages/axes/src/type-cuts.ts` 를 2.1 에 맞게 고친다. 나온 값이 `impl/TASK-0a.md` 의 V5 와 다르면 표본 A 를 계산한 시기 보정 값이 다른지부터 본다.
- 합격선 여유가 0.25%p 뿐이다(미리 잰 가장 큰 유형 11.75%). PR 본문의 영향 보고 옆에 ADR-0079 2.1 의 두 한계를 함께 적는다. S6 가 운영자에게 그대로 보인다.
- 재생성 단계 기본 갈래: ADR-0079 2.6 은 잰 값을 뒤 단계에 인자로 넘기라고 한다. 지금 스크립트는 앞 단계 상수가 바뀌면 새 프로세스에서 다시 돈다(`UPSTREAM_OUTPUTS`·`rerun`). `type-cuts.generated.ts` 를 `READING_REGEN_OUTPUTS` 와 `UPSTREAM_OUTPUTS` 에 함께 넣어 그 길을 쓴다. 커밋된 값이 옛 것이어도 끝 결과가 같다는 요구(AC-type-variety-002)를 지킨다. 가르는 값은 시기 보정과 표본 A 에서만 나오고 자기 자신을 읽지 않는다.
- 종료 코드 3 문제: `measureImpact` 는 보정을 모두 끈 지문을 앞 에픽 덤프와 견준다. 지문에 유형 키와 시기 제목이 들어 있어 가르는 값을 바꾸면 늘 3 으로 멈춘다. 기본 갈래: 이 견줌 전체(앞·뒤·갈래별)를 `ZERO_DOMAIN_CUTS` 로 돌린다. `ResultReadingOptions`·`buildProfile`·`axesOfReadings`·`readingFingerprintWith` 에 선택 인자 `cuts` 를 더해 넘긴다. 운영 경로는 이 인자를 주지 않는다. 그래서 `READING_REGEN_IMPACT` 는 앞 에픽 계산 보정의 영향이라는 뜻을 그대로 지킨다(ADR-0079 2.6 「기존 줄을 그대로 두고」, 2.1 「`ZERO_DOMAIN_CUTS` 는 옛 규칙을 부를 때만」). 덤프를 다시 뽑거나 지문 칸을 빼지 않는다.
- E 영역 구획 기본 갈래: `profile.ts` 는 영역 평균의 부호로 머리말·문장·출처를 고른다. E 만 `timingLetterDirection(…, TYPE_DOMAIN_CUTS.E)` 로 바꾼다(ADR-0079 2.2). `domainCopy` 처럼 부호로 고르는 함수에는 그 방향의 부호를 넘긴다. 세기(`stats`) 계산은 지금 값 그대로다.
- A~D 영역 구획 기본 갈래: 머리말과 문장은 지금처럼 영역 평균 0 을 기준으로 둔다. ADR-0079 2.1 은 유형 키의 글자만 옮긴다. 유형 글자와 머리말 방향이 갈리는 표본 비율을 영역마다 재어 구현 문서와 PR 본문에 적는다(INDEX N절 상류 확인 요청 1).
- 세부형 글 기본 갈래: 재생성한 표에서 가르는 소축이나 묶음이 바뀐 유형은 그 유형의 세부형 문장과 유형 페이지 고침 문구를 새 표에 맞춰 다시 쓴다(ADR-0039, 앞 두 에픽 TASK-1 의 관례). 나눌 수 없게 된 유형의 세부형 글은 지운다. 새로 나눌 수 있게 된 유형은 새로 쓴다. 글 언어와 문장 수는 그 유형의 지금 꼴을 따른다. 「결제」 를 쓰지 않는다(TC-ad-open-global-002). 바뀌지 않은 유형의 글은 손대지 않는다.
- 세부형 표 단계는 합성 표본에서 세부형을 못 정한 대유형이 있으면 던진다. 기본 갈래: 그 유형을 나누지 않는 유형(`null`)으로 둔다. `SUBTYPE_SPEC` 이 이미 `null` 을 받고 앞 에픽이 19번 유형을 그렇게 뒀다. 표본이나 문턱은 바꾸지 않는다.
- `keys.test.ts` 처럼 0 을 기준으로 단언하는 단위 시험은 `typeKeyOf(verdicts, ZERO_DOMAIN_CUTS)` 로 바꿔 규칙을 계속 지킨다. 새 기본값을 보는 시험을 따로 더한다.
- `READING_REGEN_GOLDEN_BASE` 는 그대로 둔다. 골든은 새 값으로 다시 뽑히고 이 상수는 앞 에픽 기준 커밋을 적은 글자다.
- 기준 파일 뽑기: `dump-subtype-regression.ts` 는 기준 커밋과 견주어 `apps`·`packages` 파일이 바뀌었으면 쓰지 않는다(`apps/web/test-support/` 는 뺀다). 제품 변경을 모두 커밋한 뒤 그 커밋의 40자 sha 로 `node apps/web/scripts/dump-subtype-regression.ts --base-commit <sha> --out apps/web/test-support/__fixtures__/subtype-regression-base.json --legacy-out apps/web/test-support/__fixtures__/legacy-subtype-results.json` 을 돌린다. `subtype-fixtures.test.ts` 가 커밋 상수를 갖고 있으면 함께 맞춘다. 그 뒤 제품 코드를 고치면 다시 뽑는다.
- 공유 그림 기본 갈래: 두 길 가운데 되는 쪽을 쓴다. (가) `.planning/epics/type-variety/context/reference/share-image-baseline.json` 이 있으면 그대로 옮긴다. (나) `node apps/web/scripts/dump-share-image-baseline.ts` 를 인자 없이 돌린다. 둘 다 안 되면 멈추지 않는다. 옛 파일을 그대로 두고 「공유 그림 기준 미갱신」 과 그 탓으로 실패한 시험을 PR 본문에 적는다(INDEX N절 사람 대기).
- 멈춤: V1 이 합격선을 못 넘으면 시험을 낮추지 않는다. 수를 이유에 적고 `BLOCK_REASON=needs_human` 으로 멈춘다(ADR-0079 2.9). TASK-0a V5 가 같은 수를 먼저 재므로 여기서 처음 드러날 일은 드물다.
- 영향 보고 기본 경로는 `apps/web/test-results/type-variety-impact.json` 이다. TASK-0c 가 이 경로를 artifact 로 올린다. `git status --short` 에 그 파일이 나오면 커밋하지 않는다.
- `typeKeyOf` 를 쓰는 다른 자리(`opengraph-image.tsx` 둘)는 기본값을 따라 저절로 바뀐다. 고칠 것이 없다.
- 남은 위험: 재생성 한 번이 1,200건 지문을 여러 번 셈해 오래 걸린다. 시험별 제한 시간은 앞 에픽 재생성 시험의 값을 따른다.
