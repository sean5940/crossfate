# context TASK-4 — 기준 시각 인자화와 KST 연도, 그 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-4 가 따르는 설계·테스트 계획 원문의 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 규칙은 `context/TASK-0d.md` 2절, S4a 가 본 고정 상수·호출 자리는 `context/TASK-0a.md` 5절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0026-birth-only-timing-axes.md | 092a1fedee32fd00a736269620a4512597b6f570 | 2절(2.4·2.8 둘째 줄) |
| decisions/adr/0028-deployment.md | 622a3fe99a7bf90040ef6a89a485dcd028620a90 | 3절(7절 전제 일부) |
| epics/e2-e3-54-23/test-plan.md | fd4f7fa030a0b01b8fa106c9b3802a929986fbe2 | 4절(TC 원문) |

2026-11-06 두 번째 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)에서 새 판 해시로 다시 고쳤다. 그 판의 변경(유형 분포 배포 전제·기록 줄)은 이 파일의 발췌에 닿지 않는다. TASK-2 는 dropped 되고 TASK-11 이 대신한다. 아래 「`context/TASK-2.md` 3절」 은 그대로 읽어도 된다(그 절은 새 판과 글자가 같다).

2026-11-06 S4a 재계획에서 새 판 해시로 고쳤다. 새 판 ADR-0028 7절 「정의 변경 PR 묶음」 에 ④(필수 칸과 통째 비교 시험)가 붙었지만 이 task 는 타입에 칸을 더하지 않아 3절 첫 줄은 ① ~ ③ 몫만 옮긴 그대로 둔다(④ 원문은 `context/TASK-2.md` 3절). 나머지 발췌는 새 판과 글자가 같다.

## 2. ADR-0026 2.4 기준 시각과 KST 연도 (원문)

- 없애는 것: 엔진 고정 기준 시각 상수(이름은 TASK-0a 가 적는다), 인자를 빼면 `new Date()` 를 쓰는 기본값, 패키지 안 `Date.now()` 와 인자 없는 `new Date()` 전부. `packages/` 아래 시험 파일 밖 소스에서 이 셋이 0곳이어야 한다(AC-e2-e3-54-23-008). 이 검사는 시험 하나(`findClockReads`, 6절)가 소스를 훑어 지킨다.
- 그해 값이 필요한 패키지 함수(올해 운세 문장을 만드는 `narrate` 쪽, 세운·개인년 계산)는 `referenceTime: Date` 를 마지막 필수 인자로 받는다. 기본값이 없다. 유형·소축·성격 문장 계산 함수는 기준 시각 인자를 받지 않는다. 그래서 유형 계산이 시각을 읽지 않는다는 것이 시그니처로 선다(REQ-e2-e3-54-23-001).
- 연도는 `packages/axes/src/time/kst.ts` 의 `kstYear(at)` 하나로 셈한다. `at.getTime() + 9시간` 의 UTC 연도다. 2026-12-31T14:59:59Z 는 2026, 2026-12-31T15:00:00Z 는 2027 이다(AC-e2-e3-54-23-010). ADR-0005 의 `apps/web/server/fortune-calendar/kst-period.ts` `kstYear` 는 이 함수를 다시 내보내 구현을 하나로 둔다(시그니처는 그대로).
- 앱은 지금처럼 요청마다 ADR-0005 `getNow()` 를 한 번 읽어 넘긴다. 결과 읽기 `buildResultReading(input, locale, referenceTime)`(ADR-0016)의 `referenceTime` 은 올해 운세 글에만 흘러가고 유형·소축·특징 문장 계산에는 넘기지 않는다.
- 올해 운세 문장·운세 달력은 같은 기준 시각이면 바꾸기 전과 같은 문장·같은 칸이다(REQ-e2-e3-54-23-008). 그래서 이 두 계산 안의 세운·개인년·일진 식은 고치지 않고 시각을 받는 자리만 인자로 바꾼다. 이 두 계산이 E2·E3 원값이나 유형 키를 읽으면 같은 기준 시각에서도 값이 바뀌어 REQ 가 서지 못한다. TASK-0a 가 확인하고 읽으면 S4 를 멈추고 PRD N절대로 CR 로 돌린다(N절).
- 기존 시험이 2026-09-06 고정에 기대던 곳은 시험 쪽에서 `REFERENCE_TIME_2026_09_06`(시험 도움 상수, 2026-09-06T00:00:00+09:00)을 인자로 넘겨 고친다(AC-e2-e3-54-23-009). 패키지 소스에는 이 날짜를 두지 않는다.

2.8 둘째 줄:

- 2026-09-06 고정에 기대던 fortune-calendar·result-expectation-gap 시험은 2.4 의 시험 상수를 인자로 넘긴다. 유형·문장 단언은 새 정의로 다시 뽑는다. 단언이 보는 AC 의 뜻은 바꾸지 않는다. 고친 파일 목록을 TASK-0a 가 N절에 적는다.

## 3. ADR-0028 7절 「이 에픽이 지킬 전제」 가운데 이 task 에 닿는 줄 (원문)

- 정의 변경 PR 묶음. E2·E3 판정 규칙을 바꾸는 PR 은 그 PR 안에서 ① ADR-0019 `selection-base.json` 을 `dump-selection` 으로 다시 뽑고(ADR-0026 2.8) ② 고른 E2·E3 문장의 다시 쓰기를 담아 문체 시험이 green 이며 ③ 2026-09-06 고정에 기대던 비인수 단위 시험을 `REFERENCE_TIME_2026_09_06` 인자로 고쳐야 한다. 셋 가운데 하나라도 뒤 PR 로 미루면 CIC-0001 2 가 red 가 되어 그 뒤 모든 task PR 이 막힌다. 고정 기준 시각 상수를 지우는 PR 도 ③ 을 함께 담는다. 이 묶음은 S4a deps 로 적는다. 골든 시험은 git 을 부르지 않고 커밋된 골든만 읽는다(ADR-0020 7절). `dump-selection.ts` 와 `calibrate-timing.ts` 는 CI 에서 돌리지 않는다.
- 시각과 시간대. `TZ` 는 두 job 환경에 넣지 않는다(ADR-0008·0020 7절과 같다). GitHub 호스트 실행기는 UTC 이고 로컬은 KST 일 수 있다. AC-e2-e3-54-23-010 의 「실행 환경 시간대를 UTC 와 Asia/Seoul 로 바꿔 돌려도 같다」 는 TC 가 시험 안에서 두 시간대를 만든다(예: `TZ` 를 준 자식 프로세스로 같은 계산을 두 번 돌림). job 환경 값으로 한쪽 시간대를 고정하면 그 TC 가 한 시간대만 보고 통과한다. AC-e2-e3-54-23-009 의 시험 시계(2026-09-06·2031-03-01)는 시험 안 가짜 타이머로 만들고 job 의 시계에 기대지 않는다. 기준 시각 셋(`BOUNDARY_REFERENCE_TIMES`)은 인자로 넘기므로 실행 날짜와 상관없이 같은 결과다. 한쪽(UTC 실행기·KST 터미널)만 red 면 시간대 의존으로 보고 코드를 고친다.
- 소스 검사 시험(AC-e2-e3-54-23-008, `findClockReads`)은 checkout 한 `packages/` 를 읽는다. 시험 파일(`*.test.*`, `__tests__/`) 밖 소스만 본다. 생성물(`dist/` 등)이 checkout 에 없게 커밋하지 않는다.

## 4. TC 원문 (테스트 계획 2절)

### TC-e2-e3-54-23-008 패키지 소스에 고정 기준 시각과 인자 없는 현재 시각 읽기가 0곳이다
verifies: AC-e2-e3-54-23-008; oracle: integration

- 전제: 저장소 루트의 `packages/`. 거짓 통과를 막는 임시 디렉터리 T: `src/a.ts` 에 `const REF = new Date('2026-09-06T00:00:00+09:00')`, `src/b.ts` 에 `export const now = () => new Date()`, `src/c.ts` 에 `Date.now()`, `src/d.test.ts` 와 `src/__tests__/e.ts` 에 `new Date()`, `src/f.ts` 에 `new Date(at.getTime() + 1)`.
- 동작: `findClockReads(T)` 와 `findClockReads('<저장소 루트>/packages')` 를 부른다.
- 관측 결과: T 에서 정확히 셋이 나오고 종류가 `fixed_reference`(a.ts)·`new_date_no_arg`(b.ts)·`date_now`(c.ts)이며 d·e(시험 파일)와 f(인자 있는 생성)는 나오지 않는다. `packages/` 에서는 0건이다. 0건이 아니면 실패 메시지에 파일·줄·종류를 모두 싣는다.

### TC-e2-e3-54-23-009 실행 시각을 바꿔도 같은 기준 시각 인자면 올해 운세 문장과 운세 달력이 같다
verifies: AC-e2-e3-54-23-009; oracle: integration

- 전제: 픽스처 P1~P6. 로캘 `ko`. 시험 시계 `vi.useFakeTimers({ toFake: ['Date'] })`.
- 동작: 기준 시각 `R0` 와 2027-06-15 00:00 KST 마다, 시험 시계를 `2026-09-06T12:00:00+09:00` 으로 두고 `yearFortuneText(input, 'ko', ref)` 와 ADR-0005 운세 달력 계산 함수(ref 의 기간)를 부르고, 시계를 `2031-03-01T12:00:00+09:00` 으로 옮겨 다시 부른다.
- 관측 결과: 입력·기준 시각마다 두 시계의 문장이 글자 그대로 같고 달력 칸 목록이 깊은 비교로 같다. 거짓 통과를 막으려고 `R0` 와 2027-06-15 의 올해 운세 문장이 서로 다른 입력이 하나 이상 있는지 먼저 단언한다. `yearFortuneText.length` 가 3 이다(기준 시각 인자에 기본값이 없다).

### TC-e2-e3-54-23-010 2026-09-06 고정에 기대던 기존 시험이 기준 시각 인자를 넘겨 통과한다
verifies: AC-e2-e3-54-23-009; oracle: device_manual

- 전제: S5 시험 대상 커밋의 Source 저장소와 epic root 가 갈라진 main 커밋.
- 동작: 두 커밋에서 `test/`·`integration_test/`·`packages/` 아래 시험 파일 가운데 `2026-09-06` 이나 고정 기준 시각 상수 이름을 담은 파일 목록을 뽑는다. 시험 대상 커밋에서 `corepack pnpm test` 와 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌린다.
- 관측 결과: main 커밋에서 고정 기준 시각에 기대던 시험 파일마다 시험 대상 커밋에서 기준 시각을 `REFERENCE_TIME_2026_09_06`(또는 같은 값의 인자)로 넘기고, 패키지 고정 상수를 import 하는 시험이 0개다. 두 명령에서 그 파일들의 시험이 모두 통과한다. 서명에 커밋 sha 둘, 파일 목록, 실행 시각과 통과·실패 수를 적는다.

### TC-e2-e3-54-23-011 KST 0시 앞뒤로 올해 값이 갈리고 실행 시간대와 상관없다
verifies: AC-e2-e3-54-23-010; oracle: integration

- 전제: 픽스처 P1~P6. t1 = `2026-12-31T14:59:59Z`, t2 = `2026-12-31T15:00:00Z`. 시간대 확인 스크립트 `tz-probe`(이 TC 디렉터리 안 파일, 실행 방법은 4절): t1·t2 와 P1~P6 으로 `kstYear` 와 `yearFortuneText(input, 'ko', t)` 를 계산하고 `new Date(0).getTimezoneOffset()` 과 함께 JSON 으로 낸다.
- 동작: 프로세스 안에서 `kstYear` 를 t1·t2·`2026-12-31T23:59:59.999+09:00`·`2027-01-01T00:00:00+09:00` 으로 부르고, 입력마다 `yearFortuneText(input, 'ko', t1)`·`(…, t2)`·`(…, 2026-07-01 00:00 KST)`·`(…, 2027-07-01 00:00 KST)` 를 부른다. `tz-probe` 를 환경 `TZ=UTC` 와 `TZ=Asia/Seoul` 인 자식 프로세스로 각각 돌린다. 따로 앱의 `kstYear`(ADR-0005 `kst-period`)를 같은 넷으로 부른다.
- 관측 결과: `kstYear` 가 차례로 2026·2027·2026·2027 이고 앱의 `kstYear` 도 같다. 입력마다 t1 문장이 2026-07-01 문장과, t2 문장이 2027-07-01 문장과 같다. 2026-07-01 문장과 2027-07-01 문장이 서로 다른 입력이 하나 이상 있다(먼저 단언). 두 자식 프로세스의 시간대 오프셋이 각각 0 과 −540 이고(시간대가 실제로 달랐다), 두 출력의 `kstYear`·문장 값이 서로 같고 프로세스 안 값과도 같다.

### TC-e2-e3-54-23-012 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전과 같고 해를 바꾸면 그해 값이 된다
verifies: AC-e2-e3-54-23-011; oracle: golden

- 전제: 골든 `year-calendar.ko.json`·`year-calendar.en.json`(영어 문맥). 골든의 입력이 P1~P6 인지 먼저 단언한다.
- 동작: 로캘·입력마다 `yearFortuneText(input, locale, R0)` 와 ADR-0005 운세 달력 계산 함수(기준 시각 `R0`, 골든과 같은 기간)를 부른다. 같은 입력으로 기준 시각 2027-09-06 00:00 KST 와 2027-01-01 00:00 KST 로 `yearFortuneText` 를 부른다.
- 관측 결과: 로캘·입력마다 `R0` 문장이 골든 문장과 글자 그대로 같고 달력 칸 목록(칸 날짜·칸 값)이 골든과 같다(다른 문장·다른 칸 0개). 2027-09-06 문장이 같은 입력의 2027-01-01 문장과 같고, 골든(2026) 문장과 다른 입력이 하나 이상 있다.
