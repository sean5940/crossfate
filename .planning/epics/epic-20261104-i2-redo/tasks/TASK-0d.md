<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: epic-20261104-i2-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261104-i2-redo-001, TC-epic-20261104-i2-redo-002, TC-epic-20261104-i2-redo-003, TC-epic-20261104-i2-redo-004, TC-epic-20261104-i2-redo-005, TC-epic-20261104-i2-redo-006, TC-epic-20261104-i2-redo-007, TC-epic-20261104-i2-redo-008, TC-epic-20261104-i2-redo-009, TC-epic-20261104-i2-redo-010]
decided-by: [ADR-0060]
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-i2-redo-TASK-0d-32d51c6c168c
---

# TASK-0d: 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 이 저장소에서 QA 소유다. 엔지니어 TASK-0a 가 이 경로를 고치면 `foreign_owned` 라 이 QA task 가 인수 테스트를 쓴다(앞 에픽 svg-css-8-280ms TASK-0d 선례). 테스트 계획이 integration 층(TC-005·007·008·010)을 배정해 시험 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`).

- 연결되는 brief 능력 (Capability): AC-epic-20261104-i2-redo-001~007 의 자동 TC(사본 `context/TASK-0d.md` 2·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-001~006·009·010 은 assertion 으로 red 다. `baseline: green` 인 TC-007·008 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - widget TC(001·002·003·004·006·009): `test/acceptance/epic-20261104-i2-redo/tc-0NN-<설명>.test.tsx`, 파일 머리 `// @vitest-environment jsdom`.
  - integration TC(005·007·008·010): `integration_test/acceptance/epic-20261104-i2-redo/tc-0NN-<설명>.test.ts`, 파일 머리 `// @vitest-environment node`.
  - env 시험 `env.test.ts`(node)·`env.test.tsx`(jsdom), 이름 앞머리 `env:`. 시험 도움(`captureOutgoingShares` 의 네 카카오 옵션, `withKakaoKeyForTest`, `inviteMatchCountForTest`, `inviteClientElementForTest`, 앞 에픽 `submitInviteFormForTest`·`seedInviteForTest`·`seedPurchaseForTest`)을 import 할 수 있고 시험 D1 이 `matches` 표를 가진다는 것을 본다.
  - 이 에픽 전용 도우미는 각 디렉터리의 `support/` 에 둔다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유, TASK-0a·TASK-1). TC-011(device_manual, 사람 서명). 앞 에픽 인수 시험 고치기(TASK-2). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부와 그 지원 파일(import 로만 쓴다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁 심볼, 시험 도움, 확인 기록 `impl/TASK-0a.md`).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` 에서 TC-epic-20261104-i2-redo-001·002·003·004·005·006·009·010 이 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-007·008 은 통과한다(승인된 테스트 계획의 `baseline: green`). import 오류·타입 오류·`TypeError`·`ENOENT` 로 서는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(카카오 문맥에서 `kakaoJsKey()` 값, GA4 대역 첫 `trackEvent`, 픽스처 `outcome.ok`, 자식 리포트 꼴)은 통과한다. 머리 단언이 다른 task 몫 값(카카오 버튼, 저장 실패 알림 문구, 서버 중복 거르기)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: 앞 에픽 인수 시험을 건드리지 않았다. `git diff --name-only epic/epic-20261104-i2-redo` 가 `test/acceptance/epic-20261104-i2-redo/`·`integration_test/acceptance/epic-20261104-i2-redo/`·`.planning/epics/epic-20261104-i2-redo/impl/` 아래만 낸다.
- [ ] V4: `impl/TASK-0d.md` 「앞 에픽 기준선」 에 이 task 를 시작할 때 epic root 에서 `corepack pnpm test test/acceptance/epic-20261104/ test/acceptance/epic-20261115-2/ test/acceptance/seo-geo-aeo/ integration_test/acceptance/epic-20261104/` 로 얻은 실패 TC 이름 목록(없으면 「없음」)이 있다. TC-010 의 `REQUIRED_TCS` 아홉 가운데 그때 red 인 것이 무엇인지 따로 적는다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 이 디렉터리의 red 인수 시험을 필수 체크에서 뺀다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- TC-005 의 동시 제출 판((2) `Promise.all`)은 시험 D1 `sqliteD1()` 의 `batch` 가 트랜잭션이 아니라 문장을 차례로 돈다(`context/TASK-0a.md` 4절 확인 7). `FormSubmitObservation.created` 는 표 전체 행 수 차이라 두 관측이 겹치면 합이 어긋날 수 있다. 행 수 판정은 `inviteMatchCountForTest` 로 하고 `created` 합은 테스트 계획 문장대로 둔다. 겹쳐서 흔들리면 「판정 요약」 에 적고 진행한다(근거 테스트 계획 TC-005 관측 결과, 1절 「초대·궁합 픽스처」).
- TC-001~006·009·010 가운데 이 task 시점에 green 인 것이 있으면 단언을 다시 읽어 독립 상수로 견주는지 본다. 그래도 green 이면 시험을 비틀지 않는다. TC 이름과 까닭을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다. 검증은 S3 승인본의 `baseline: green` 칸만 읽어 이 task 안에서 풀 길이 없다.
- TC-007·008 이 red 면 시험을 비틀지 않는다. 실패 이름과 첫 실패 단언을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다.
- TC-010 은 자식 vitest 를 띄워 오래 걸린다. 파일 안 시간 제한 600000ms 를 그 TC 에만 준다(테스트 계획 4절). 자식 명령의 앞 에픽 경로 목록은 끝 `/` 를 붙인다.
- jsdom 시험이 시험 D1 을 쓰는 도움을 부르면 앞 에픽 선례대로 그 시험만 node 환경으로 옮기지 않고 `test-support/epic-20261104/forms.ts` 머리 주석(jsdom 창을 따로 만든다)을 따른다. TC-006 (가) 처럼 jsdom 에서 초대 화면과 시험 D1 을 함께 써야 하면 `impl/TASK-0a.md` 의 확인 기록과 앞 에픽 TC-041 시험 꼴을 그대로 따른다.
- 남은 위험: TC 열과 env 시험을 한 세션(3600초)에 못 끝낼 수 있다. env 시험·baseline TC 부터 커밋하고 이어받게 PR 에 적는다.
