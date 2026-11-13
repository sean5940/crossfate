---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-11
created: 2026-11-13
status: done
---

# TASK-11 구현 문서 — 초대 화면 비공개 골든(TC-seo-geo-aeo-010)을 TASK-2 가지 위에서 다시 뽑는다

## 판정 요약

- 고친 시험은 `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 하나다. 시험 코드(`golden-private.test.ts`)와 다른 골든 둘(`private-result`·`private-match`)은 그대로다.
- 이 worktree 는 `origin/feat/epic-20261104-TASK-2`(4fddb653)에서 잘랐다. 그 가지에는 TASK-2 의 새 초대 화면 배치와 epic root 의 파스텔 입력 칸 토큰이 함께 들어 있다.
- 다시 뽑은 골든은 앞 병합 커밋 5418da86 이 엔지니어 가지에서 뽑았던 판과 바이트 단위로 같다(`git diff --quiet 5418da86 -- <골든>` 종료 코드 0). 그 판이 scope_violation 으로 막힌 까닭은 내용이 아니라 엔지니어 가지가 QA 소유 파일을 바꾼 것이었다. 이번에는 QA task 가 같은 렌더를 뽑는다.
- 지금 판정할 것: 없음. 미결 사안: 없음.

## 1. 범위

- 바꾼 파일: 위 골든 하나와 이 구현 문서.
- 바꾸지 않은 것: 구현 코드, 테스트 계획 문서, 다른 TC 의 기대값.

## 2. 따른 계획 원문

| 바꾼 줄 | 따른 원문 |
|---|---|
| `private-invite.ko.html` 1줄(렌더 HTML 전체) | 에픽 `brief.md` 5.12 UXDR-0024 결정: "초대 화면은 받은 사람에게 폼 제목 「내 생년월일」 폼만 먼저 보이고 초대를 만든 사람에게만 보낼 링크 상자를 폼 앞에 둔다", 같은 절 "생년월일 화면·초대 화면·결과 화면의 영문 대문자 눈썹(「STEP 1」 등)을 두지 않는다" <!-- style-exempt: 원문 인용 --> |
| 같은 줄 | 원 task 명세 `tasks/TASK-2.md` 제목: "초대 화면을 소유 쿠키로 가른 역할별 배치 … 로 그린다", 2절 범위 `apps/web/components/invite/{InvitePageBody,SendLinkBox,InviteFormClient}.tsx` <!-- style-exempt: 원문 인용 --> |

- TC-seo-geo-aeo-010 은 앞 에픽(seo-geo-aeo) TC 다. 이 골든은 "그 에픽 전과 같다" 를 지키는 회귀 골든이라 뒤 에픽이 의도해 바꾼 화면은 다시 뽑아 왔다(이력: b9fe5019 초대 화면 새 배치, 12ee96a8 파스텔 토큰). 계획과 원 task 명세가 모두 새 배치를 말해 계획을 바꿀 일이 없다.

## 6. 자가검증 기록

| 확인 | 명령 | 결과 |
|---|---|---|
| 골든 다시 뽑기 | `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts -u` | `Snapshots 1 updated`, `Tests 1 passed (1)`. 바뀐 파일은 `private-invite.ko.html` 하나 |
| 앞 병합 판과 견주기 | `git diff --quiet 5418da86 -- test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` | 종료 코드 0(같음) |
| V2 고친 시험 통과 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-2 --only test/acceptance/seo-geo-aeo/golden-private.test.ts` | `GATE_PARTIAL_RESULT=green checks=1 sha=4fddb653 files=1` |
| 전체 게이트 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-2` | `GATE_VERIFY_RESULT=green checks=5 sha=4fddb653` (install·test·typecheck·lint·build) |
| V3 변경 파일 | `git diff --stat origin/feat/epic-20261104-TASK-2` | 골든 하나와 이 문서 |

- 테스트: `test/acceptance/seo-geo-aeo/golden-private.test.ts` 의 `TC-seo-geo-aeo-010 한국어 개인 결과·궁합·초대 페이지 HTML 이 이 에픽 전과 같고 체계 비교는 접힘 안에 있다` (기존 시험, 이 task 는 골든만 고침)
- 구현 코드는 읽지 않고 렌더만 돌렸다(QA 역할 규칙).
