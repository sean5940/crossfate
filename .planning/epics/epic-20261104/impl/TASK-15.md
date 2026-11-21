---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-15
created: 2026-11-13
status: done
test-fix-for: TASK-4
---

# TASK-15 구현 문서: TASK-4 가지 위에서 초대 페이지 골든을 다시 뽑는다

## 판정 요약

- 지금 판정할 것: 없음. 시험 코드는 바꾸지 않았고 골든 파일 하나만 TASK-4 가지 위에서 다시 뽑았다.
- 미결 사안: 없음.
- UI task 아님(화면 코드를 바꾸지 않는다).

## 1. 범위

- 바꾼 파일: `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 와 이 문서뿐이다.
- cut base 와 PR base: `origin/feat/epic-20261104-TASK-4`(`09d7ddac`). task frontmatter `test-fix-base` 를 따랐다.
- 구현 코드는 읽지 않았다. 원 task 가지를 돌려 골든만 다시 뽑았다.

## 2. 무엇이 달라졌나

- 골든의 마크업·속성·`data-ux-key` 는 그대로다. TASK-2 배치 Key(`ux.epic_20261104.06.invite_form`·`form_title`·`privacy_summary`·`privacy_policy_link`·`birth_field`·`privacy_notice`·`submit_button`)가 모두 남아 있다.
- 바뀐 것은 글뿐이다. 합니다체 초대 문장이 TASK-4 의 해요체 문장으로 바뀌었다.
  - 제목 「상대와의 궁합을 봅니다」 → 「상대와의 궁합을 봐요」
  - 리드 「한 사람만 결제하면 둘 다 볼 수 있어요. 회원가입은」 → 「한 사람만 결제해도 둘 다 봐요. 가입은」
  - 성별·시간·장소 안내, 닉네임 칸 자리표시 「결과 화면에 표시됩니다」 → 「결과에 이 이름으로 나와요」
  - 개인정보 안내 전문 넷의 끝맺음(「씁니다」→「써요」 등)
  - 「궁합을 이렇게 봅니다」 상자의 제목과 두 항목, 맺음말

## 6. 자가검증 기록

### 6.1 결정 기록: 고친 줄과 따른 계획 원문

| 고친 것 | 따른 계획 원문 |
|---|---|
| 초대 골든의 제목·「이렇게 봐요」 상자 문장 | `context/TASK-4.md` 2절 표 A11 행: `invite.title`·`howTitle`·`howItems` 를 「{who:과} 내 궁합을 봐요 / 이렇게 봐요 / 앞에 나서는 성향은 서로 달라야 편해요…」 로 |
| 초대 골든의 나머지 문장(리드·입력 안내·닉네임 자리표시·개인정보 안내) | `context/TASK-4.md` 20줄 「다른 에픽 시험 맞추기(REQ-epic-20261104-031)」: 이 에픽이 바꾼 문장을 글자 그대로 단언하는 줄만 새 값으로 고치고 AC 의 뜻은 바꾸지 않는다. `brief.md` 412·451줄(UX-06 제목 예시 「지민님과의 궁합을 봐요」, 해요체·83건 판), 651줄(개인정보 안내 전문은 지금 문장을 해요체로) |
| 시험 파일 `golden-private.test.ts` | 바꾸지 않음. TC-seo-geo-aeo-010 의 뜻(HTML 이 원 판과 같고 체계 비교는 접힘 안)은 그대로다 |

- 옛 골든이 낡은 까닭: epic root 를 TASK-4 가지에 합치며 받은 골든은 TASK-2 배치 위에 옛 합니다체 문장이 얹힌 판이다(TASK-4 구현 문서 6.5). TASK-4 가 의도해 바꾼 문장이라 계획 원문이 새 동작을 말한다. 계획을 바꿀 일은 아니다.
- 원 task 명세(`tasks/TASK-4.md` 26·31줄)도 초대 화면 문장을 해요체로 고친다고 적어 계획과 서로 맞는다.

### 6.2 확인 명령과 결과

| 명령 | 결과 |
|---|---|
| `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo/golden-private.test.ts -u` | `Snapshots 1 updated`, `Tests 1 passed`. 바뀐 파일은 `private-invite.ko.html` 하나(`git status --short`) |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4 --only test/acceptance/seo-geo-aeo/golden-private.test.ts` | `GATE_PARTIAL_RESULT=green checks=1 sha=09d7ddac files=1` |
| `corepack pnpm exec vitest run test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo` | `Test Files 22 passed (22)`, `Tests 117 passed (117)`. TASK-4 가지에서 red 이던 TC-seo-geo-aeo-010 이 통과 |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-4` | `GATE_VERIFY_RESULT=green checks=5 sha=09d7ddac` |

- 테스트: `test/acceptance/seo-geo-aeo/golden-private.test.ts` (TC-seo-geo-aeo-010, 골든만 다시 뽑음. 새로 쓴 시험 없음)

### 6.3 범위 확인(V3)

- `git diff --stat origin/feat/epic-20261104-TASK-4` 의 파일은 골든 하나와 이 문서 하나다.
