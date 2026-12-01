<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: dropped
epic-key: svg-css-8-280ms
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: qa
risk: medium
derived: true
derived-reason: ADR-0056 7절 「앞 증분 시험」 의 연출 길이·횟수 값 고침. QA 소유 경로라 엔지니어 TASK-1 이 고치지 못해 따로 둔다
tested-by: [TC-svg-css-8-280ms-010]
decided-by: [ADR-0056]
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/context/TASK-2.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 앞 증분 인수 시험의 연출 시간 값을 새 값에 맞춘다 (QA)

## 1. 목적

TASK-1 이 연출 값(최소 흔들림 4→2번, 막대 상승 560→660ms, 머묾 700→160ms)을 바꾸면 그 값을 글자로 단언하던 앞 증분 인수 시험이 red 가 된다. 시험 파일은 QA 소유라 이 task 가 ADR-0056 7절 여섯째 갈래 안에서만 고친다. TC-010 을 green 으로 되돌린다.

- 연결되는 brief 능력 (Capability): ADR-0056 7절 「앞 증분 시험」, 테스트 계획 5절 첫 줄(사본 `context/TASK-2.md` 2·4절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 뽑기 계보 앞 증분 인수 시험이 새 연출 값에서 실패 없이 돈다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `context/TASK-2.md` 5절 표의 파일(`test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/` 아래)과 이 task 가 같은 검색으로 더 찾은 QA 소유 시험. 고침 규칙은 같은 파일 6절이다.
- 명시적 제외 (non-goals): 앱 코드와 `apps/web/` 아래 모든 파일, `test/acceptance/svg-css-8-280ms/`(TASK-0d 가 쓴 이 에픽 TC), 여섯째 갈래 밖의 시험 수정. 고칠 수 없는 시험이나 앱이 승인된 동작과 달라 실패하는 시험은 고치지 않고 발견 목록에 적는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 시험의 시간 값 밖 단언(막대 수, 효과·이동 순서, 움직임 줄이기 700ms, 요청 수, 이벤트 키·값), 그 지원 파일.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(새 연출 값이 epic root 에 있어야 고친 시험이 green 이 된다).
- 외부 자원·결정: `impl/TASK-0a.md` 의 시간 값 시험 목록(QA 소유 몫), `impl/TASK-0d.md` 「앞 증분 기준선」.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/svg-css-8-280ms -t "TC-svg-css-8-280ms-010"` 에서 TC-010 이 green 이다(게이트 층: integration).
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3` 의 실패 이름이 `impl/TASK-0d.md` 「앞 증분 기준선」 목록 안에 있다. `git grep -nE "4 \* 280|560 \+ 700|toBe\(1120\)|toBe\(1260\)" -- test/acceptance integration_test/acceptance` 출력이 비어 있다.
- [ ] V3: `git diff epic/svg-css-8-280ms -- test/acceptance integration_test/acceptance` 의 더한 줄(`+`)에 `.skip(`·`.todo(`·`skipIf(`·`it.only(` 가 0건이다. 지운 `expect(` 줄 수가 더한 `expect(` 줄 수보다 많지 않다.
- [ ] V4: `git diff --name-only epic/svg-css-8-280ms` 의 경로가 모두 `test/acceptance/epic-20261119/`·`test/acceptance/epic-20261119-i2/`·`test/acceptance/epic-20261119-i3/`·`integration_test/acceptance/`·`.planning/epics/svg-css-8-280ms/impl/` 아래다(`apps/web/`·`test/acceptance/svg-css-8-280ms/` 변경 없음).
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 같은 파일의 머리 주석이 옛 값(「4 × 280」「560 + 700」)을 설명하면 새 값과 근거(ADR-0056 6절)로 고친다. 시험 이름 문자열의 TC-ID 앞머리는 바꾸지 않는다.
- TASK-1 이 아직 시간 값 밖의 이유로 앞 증분 시험을 깨뜨렸으면 그 시험은 고치지 않는다. 이름과 단언을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다(ADR-0056 7절 「여섯 갈래로 고칠 수 없으면 고치지 않고 발견 목록에 적는다」).
- 남은 위험: TC-010 은 `epic-20261119-i2` 디렉터리만 돈다. 다른 두 디렉터리는 V2 가 기준선과 견준다.

### blocked 사유 (2026-11-29)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-epic-20261119-010 의 「이동 애니메이션 요소 수 0」 단언이 ADR-0056 이 요구한 정지 transform 을 이동으로 세어 시간 값 밖의 이유로 red 다(task N절 규칙: 고치지 않고 needs_human). · 세션 23782f30-4181-43ca-8900-56845e9cdaf2 · 기록: ultra_run_one (2026-11-29)

### 시간 상자로 뺌 (2026-11-30)

사유: timebox. 증분 기한 2026-11-30T00:44:14+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-svg-css-8-280ms-007
