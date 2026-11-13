# TASK-7 구현 문서 — 초대 화면 HTML 골든(TC-seo-geo-aeo-010) 다시 뽑기

- 원 task: TASK-2 (PR #473, 가지 `feat/epic-20261104-TASK-2`)
- worktree base: `origin/feat/epic-20261104-TASK-2` (`1d0f51ea`). PR base 도 같은 가지다(task frontmatter `test-fix-base`).
- 역할: QA 시험 수정 task. 구현 코드는 읽지도 바꾸지도 않았다.

## 1. 판정 요약

- 지금 판정할 것: 없음. 고칠 시험 목록(task 2절)의 골든 파일 하나만 원 task 구현 위에서 다시 뽑았다.
- 미결 사안: 없음.
- 범위: 바꾼 파일은 `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 와 이 문서뿐이다. 같은 시험의 결과·궁합 골든(`private-result.ko.html`·`private-match.ko.html`)은 원 task 위에서도 그대로 맞아 `-u` 가 다시 쓰지 않았다(`Snapshots 1 updated`).
- 작업 크기가 파일 하나라 impl-plan·impl-worker subagent 로 나누지 않고 이 세션이 직접 했다.

## 2. 무엇이 왜 낡았나

- 시험 `test/acceptance/seo-geo-aeo/golden-private.test.ts` 의 TC-seo-geo-aeo-010 은 초대 페이지 HTML 전체를 파일 스냅숏으로 견준다. 골든은 seo-geo-aeo 에픽 때 뽑은 옛 초대 화면이다(눈썹 「교차 궁합」, 폼 앞 「궁합을 이렇게 봅니다」 상자와 보낼 링크 상자, 폼 제목 「상대방 생년월일」, 폼 앞 개인정보 안내 상자).
- 이 에픽의 계획이 초대 화면 배치를 의도해 바꿨다. 원 task TASK-2 가 그 배치를 구현했으니 옛 기대값이다(QA 규칙 「원 task 가 의도해 바꾼 동작의 옛 기대값」).
- 시험 본문(체계 비교가 접힘 안에 있다는 단언)은 고치지 않았다. 다시 뽑은 HTML 로도 그 단언이 통과한다.

## 6. 자가검증 기록

### 결정 기록: 따른 계획 원문

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| `private-invite.ko.html` 1줄 전체(초대 화면 HTML) | `context/TASK-2.md` 2절 ADR-0029 2.7 「배치. `guest`: 제목·리드 → `invite_form`(폼 제목 「내 생년월일」) → 「궁합을 이렇게 봐요」. 폼 앞에 안내 상자가 없고 `send_link_box` 가 렌더 트리에 없다.」 |
| 같은 줄의 폼 안 순서 | `context/TASK-2.md` 2절 ADR-0029 2.7 「폼 안 순서. … (초대만 폼 제목 `form_title` `h2`) → `PrivacySummary`(`privacy_summary` `p`, 안에 `privacy_policy_link` `a`) → 생년월일 칸(`birth_field`) → 나머지 칸(…닉네임은 맨 뒤) → `privacy_notice` → 제출 버튼(`submit_button`)」 |
| 같은 줄의 역할 판정 결과(받은 사람 배치) | `context/TASK-2.md` 2절 ADR-0029 2.7 「초대 역할 … 그 밖(거짓, 아이디 없음, 쿠키 없음, 검증 오류)은 `guest` 다」. 시험은 쿠키 없이 렌더하므로 받은 사람 배치가 맞다 |
| 같은 줄 전체 | `brief.md` 5.12 UXDR-0024 Decision 「초대 화면은 받은 사람에게 폼 제목 「내 생년월일」 폼만 먼저 보이고 초대를 만든 사람에게만 보낼 링크 상자를 폼 앞에 둔다」, 부연 「받은 사람: 제목 → 리드 → 폼(「내 생년월일」) → 「궁합을 이렇게 봐요」. 폼 앞 상자 0개. 보낼 링크 상자 없음.」 |

- 다시 뽑은 골든에서 Key 순서를 확인했다: `partner_form` / `invite_form` → `form_title` → `privacy_summary` → `privacy_policy_link` → `birth_field` → … → `privacy_notice` → `submit_button`. `send_link_box` 는 없고 「내 생년월일」 이 있으며 「궁합을 이렇게 봅니다」 상자는 폼 뒤에 있다.
- 계획과 다른 점 하나를 기록만 한다: 계획 원문의 소제목은 「궁합을 이렇게 봐요」 인데 렌더된 글은 지금 「궁합을 이렇게 봅니다」 다. 화면 문장 해요체 고침은 이 시험 수정의 범위 밖이고(구현 코드), 골든은 원 task 가지가 지금 그리는 HTML 을 그대로 담는다. 문장이 바뀌면 그 PR 이 이 골든을 다시 뽑는다.

### 실행 기록

| 명령 | 결과 |
|---|---|
| `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private` (고치기 전) | 1 failed — `Snapshot … 3 mismatched`(세 번째 스냅숏 = 초대). 결과·궁합 스냅숏은 일치 |
| `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private -u` | 1 passed, `Snapshots 1 updated` |
| `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private` (고친 뒤) | `Tests 1 passed (1)` — TC-seo-geo-aeo-010 |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-2` | `GATE_VERIFY_RESULT=green checks=5` (install·test(acceptance 제외)·typecheck·lint·build 모두 ok) |

### 게이트

- 커밋 직전 래퍼 결과: `GATE_VERIFY_RESULT=green checks=5 sha=1d0f51ea tests=unset`. 게이트는 인수 경로를 빼고 돌아서 골든 시험 통과는 위 직접 실행 줄이 근거다.

### 테스트

| batch | 테스트 | 결과 |
|---|---|---|
| 1 | `test/acceptance/seo-geo-aeo/golden-private.test.ts` TC-seo-geo-aeo-010 (골든 갱신, 시험 본문은 그대로) | green |
