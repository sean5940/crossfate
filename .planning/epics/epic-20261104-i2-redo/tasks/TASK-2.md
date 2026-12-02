<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: dropped
epic-key: epic-20261104-i2-redo
task-id: TASK-2
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: qa
risk: medium
implements: [REQ-epic-20261104-i2-redo-004]
tested-by: [TC-epic-20261104-i2-redo-010]
decided-by: [ADR-0060]
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-2.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 카카오 버튼·초대 제출·초대 화면 골든을 단언하는 앞 에픽 인수 시험을 새 동작에 맞춘다

## 1. 목적

TASK-1 이 카카오 버튼을 키와 SDK 준비에 묶고 카카오 링크의 utm 을 걷으면 앞 에픽 인수 시험 일부가 red 가 된다. 초대 화면 HTML 골든(TC-seo-geo-aeo-010)은 PR #473 뒤부터 red 다. 인수 시험은 QA 소유라 이 QA task 가 테스트 계획 5절대로 맞춘다. 마지막 task 라 이 에픽의 통합 확인(TC-010)도 green 으로 만든다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261104-i2-redo-004, AC-epic-20261104-i2-redo-007, 테스트 계획 5절(사본 `context/TASK-2.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 앞 에픽 인수 시험과 이 에픽 인수 시험이 모두 green 이라 S5 가 막히지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `test/acceptance/epic-20261104/task5-match-share.test.tsx`(TC-029)·`task6-events.test.tsx`(TC-042)와 그 지원 `test/acceptance/epic-20261104/support/share.ts`(`installKakaoStub`): 카카오 대역 자리를 `captureOutgoingShares(window, { kakao: 'ready' })` 나 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 로 바꾸고, 카카오 주소 기대값을 표지 없는 `matchShareUrl(location.origin, 'ko', matchId)` 로 둔다. 클립보드·이벤트·문턱·순서 단언은 그대로다.
  - `test/acceptance/epic-20261115-2/share-match-box.test.tsx`(TC-003)·`share-result-box.test.tsx`(TC-002): 카카오 항목만 바꾼다. 복사·기기 공유의 표지 단언과 골든 `urls` 대조는 그대로다.
  - `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html`: TASK-1 머지 뒤 기본 상태 마크업으로 다시 뽑는다. `private-match`·`private-result` 골든은 고치지 않는다.
  - 다른 앞 에픽 인수 시험이 TASK-1 뒤 red 면 같은 원칙(바뀐 것은 카카오 갈래와 의도한 초대 폼 동작뿐)으로 맞춘다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). 이 에픽 인수 시험(TASK-0d 가 썼다, 고치지 않는다). epic-20261104 TC-026·027·041·045 의 기대값(테스트 계획 5절 「기대값을 바꾸지 않는다」). `.github/`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 시험의 복사·기기 공유 utm 단언, `match_share_box_view`·`match_share_click` 이름·매개변수 단언, 궁합·결과 HTML 골든, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-1(새 동작이 머지돼야 맞춘 시험이 green 이 된다).
- 외부 자원·결정: 테스트 계획 TC-010·5절, ADR-0060 2.3(사본 `context/TASK-2.md`). TASK-0d 의 앞 에픽 기준선 `impl/TASK-0d.md`.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo` 에서 TC-epic-20261104-i2-redo-010 이 통과하고 건너뜀이 0 이다. 그 자식 리포트에서 `REQUIRED_TCS` 아홉(TC-epic-20261104-026·027·029·041·042·045, TC-epic-20261115-2-002·003, TC-seo-geo-aeo-010)이 모두 `passed` 다.
- [ ] V2: 이 에픽 인수 시험 전부가 green 이다. `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` 가 실패 0, 건너뜀 0 이다.
- [ ] V3: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/epic-20261104-i2-redo` 가 `test/acceptance/epic-20261104/`, `test/acceptance/epic-20261115-2/`, `test/acceptance/seo-geo-aeo/`, `integration_test/acceptance/epic-20261104/`, `.planning/epics/epic-20261104-i2-redo/impl/` 아래만 낸다. 그 가운데 `__golden__/` 아래 파일은 `private-invite.ko.html` 하나다.
- [ ] V4: 지키는 단언을 지우지 않았다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/epic-20261104/task2-forms-golden.test.tsx test/acceptance/epic-20261104/task2-invite-events.test.tsx` 출력이 비어 있다. PR 본문에 고친 시험마다 바꾼 단언과 그 근거(테스트 계획 5절의 해당 줄)를 한 줄씩 적는다.
- [ ] V5: 초대 골든 차이가 의도한 것뿐이다. PR 본문에 `git diff epic/epic-20261104-i2-redo -- test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 의 바뀐 덩어리마다 출처(PR #473 또는 이 에픽 ADR-0060 2.2 의 6)를 적고 사람 확인을 요청한다.
- [ ] V6: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 엔지니어 TASK-1 과 역할이 달라 task 를 나눴다(엔지니어 PR 은 QA 소유 인수 시험을 고치면 `scope_violation` 이다). TASK-1 의 `tested-by` 에 앞 에픽 TC 가 없어 이 QA task 를 뒤에 두어도 TASK-1 이 막히지 않는다.
- 앞 에픽 TC 는 다른 에픽의 ID 라 이 task 의 `authors` 에 적지 않았다. 이 에픽 추적은 TC-010 이 맡는다.
- epic-20261104 TC-027 이 TASK-1 의 저장 실패 알림 때문에 red 면 기대값을 고치지 않는다. 그 차이가 이 에픽이 의도한 알림뿐인지 「판정 요약」 에 적고 `needs_human` 으로 끝낸다(테스트 계획 5절 「골든을 고치는 일은 사람에게 묻는다」).
- TASK-1 뒤에도 앞 에픽 시험이 이 에픽과 무관한 까닭으로 red 면(TASK-0d 기준선에 이미 있던 실패) 그 시험을 고치지 않는다. 이름과 기준선 기록을 「판정 요약」 에 적는다. 그 TC 가 `REQUIRED_TCS` 에 들면 `needs_human` 으로 끝낸다.
- 골든은 시험 파일 머리 주석이 적은 갱신 방법(환경 변수나 스크립트)으로 다시 뽑는다. V 줄에는 환경값 접두를 쓰지 않는다. 갱신에 접두가 필요하면 그 명령은 「판정 요약」 에 적는다.
- 남은 위험: TC-010 이 자식 vitest 로 앞 에픽 시험을 한 번 더 돌려 CIC-0002 시간이 는다(테스트 계획 4절).

### blocked 사유 (2026-12-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-027(저장 실패 알림)과 TC-045(같은 입력 중복 막기)가 TASK-1 의도대로 red 인데, 테스트 계획 5절은 두 기대값을 바꾸지 못하게 해 골든·단언을 어떻게 고칠지 사람이 정해야 함 · 세션 8b157f4c-fa28-407d-8626-fb5d203b2d16 · 기록: ultra_run_one (2026-12-02)
