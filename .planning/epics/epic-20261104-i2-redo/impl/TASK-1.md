<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-02
last-reviewed: 2026-12-02
status: draft
epic-key: epic-20261104-i2-redo
task-id: TASK-1
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 카카오톡 보내기를 운영에서 켜고 초대 제출을 서버에서 한 번만 받는다

## 판정 요약

- 만드는 것:
  - 서버가 `kakaoJsKey()` 로 키를 넘기고 `useKakaoShare` 가 SDK 를 읽어 준비됐을 때만 카카오 버튼을 그린다(결과 상자·잠긴 궁합·연 궁합).
  - 카카오 카드는 `kakaoShareArgs` 로 만든다. `buttons` 없는 `feed` 이고 주소는 utm 없이 그대로 쓴다.
  - 초대 제출은 `invite_submissions` 표가 (초대, 입력 지문) 하나에 궁합 하나만 남긴다. 다시 내면 처음 만든 궁합으로 간다.
  - 저장소가 실패하면 폼 버튼 바로 앞에 `role=alert` 알림을 띄우고 넣은 값을 그대로 둔다.
- 지금 판정할 것: 앞 에픽 인수 시험 일곱 건이 ADR-0060 의 의도대로 바뀐 동작 때문에 red 다(아래 「N. Notes」). 골든·기대를 고치는 일은 사람이 정한다.
- 남은 위험:
  - SDK 무결성 값(`KAKAO_SDK_INTEGRITY`)은 TASK-0a 가 적은 값을 그대로 썼다. 카카오 CDN 파일과 직접 대조하지 못했다. 틀리면 운영에서 버튼이 안 보이고 복사 버튼으로 물러선다.
  - 운영 반영 전에 카카오 콘솔 도메인 등록과 `KAKAO_JS_KEY` 비밀값이 있어야 버튼이 보인다(PR 본문 운영자 몫).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 앞 에픽 골든 TC-epic-20261104-027 이 `crashed:true` 를 기대한다 | 사람(QA 소유 경로) | 저장 실패 알림을 기대하도록 골든을 다시 뽑을지 정한다 |
| 앞 에픽 TC-044·045·029·042·115-2-002·003 의 기대가 옛 동작이다 | 사람(QA 소유 경로) | ADR-0060 기준으로 기대를 고칠지 정한다 |

시작 때 V4 기준: `test/acceptance/seo-geo-aeo/` 121건 가운데 120 통과, 실패는 TC-seo-geo-aeo-010 스냅샷 1건이다. 끝난 뒤에도 같다.

구현 중 정한 것:

- `kakaoTitle` prop 을 더했다. ADR 시그니처에는 없지만 카드 제목을 서버 문구(`ui.match.metaTitle`·`ui.result.metaTitle`)로 넘기려면 필요했다.
- 이미 있는 궁합(`existing`)으로 갈 때는 소유권을 주지 않는다. 처음 만든 브라우저만 상대 결과의 주인이다.
- `saveMatch` 를 오버로드해 초대 경로도 같은 함수를 지나게 했다. 인수 시험 TC-009 와 forms 시험이 `saveMatch` 하나를 막아 두 길을 함께 본다.
- 성공한 뒤 폼을 잠그는 데 끝나지 않는 promise 를 쓰지 않고 `navigating` 상태를 켰다. React 19 는 그런 promise 가 있으면 다음 transition 을 커밋하지 않는다.
- 결과 상자 카카오 버튼 글은 궁합 화면 문구 `match.shareKakao` 를 함께 쓴다.
- TC-005 의 동시 제출은 시험 D1 의 batch 가 트랜잭션이 아니어도 선점 행의 UNIQUE 충돌로 하나만 남았다.

## 6. 자가검증 기록

| V | 명령 | 결과 |
|---|---|---|
| V1 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104-i2-redo` | `GATE_VERIFY_RESULT=green checks=4` |
| V2 | `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` | TC-010 을 뺀 11파일 15건 통과, 건너뜀 0. `tc_preview.py` 도 `TC_PREVIEW=green tcs=9` |
| V3 | 게이트 단위 시험 | (가) `lib/share/__tests__/kakao.test.ts`, (나) `lib/invite/__tests__/submission.test.ts`, (다)·(라) `lib/__tests__/db.test.ts` 「초대 제출 한 번만 받기」 파일·D1 두 저장소 |
| V4 | `corepack pnpm test test/acceptance/seo-geo-aeo/` | 시작 때와 같다(120/121, 실패는 TC-seo-geo-aeo-010 하나) |
| V5 | `sendScrap`·`NEXT_PUBLIC_KAKAO` 검색(components·lib·app) | 0건. ShareBar 의 kakao 줄에 `tagShareUrl` 없음 |
| V6 | `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` | 출력 없음. ShareBar 에 색 리터럴 없음 |
| V7 | `git status --short` | QA 경로 변경 없음. 이관은 새 파일 `0013_invite_submissions.sql` 하나 |
| V8 | PR 본문 | 운영자 몫·TC-011 서명·롤백을 적었다 |

- 빨간불: 구현 전 단위 시험 5파일 17건 실패를 확인했다.
- `next dev` 가 저절로 바꾼 `apps/web/tsconfig.json` 은 원래대로 돌렸다.

## N. Notes

앞 에픽 인수 시험 가운데 이 task 로 바뀐 것(모두 ADR-0060 이 의도한 변화다):

- TC-epic-20261104-027: 초대 저장 실패 골든이 `crashed:true` 를 기대한다. 이제 폼이 알림(`ui.invite.submitStoreError`)을 띄운다.
- TC-epic-20261104-044·045: 같은 초대에 같은 입력을 다시 내면 `created:false` 가 되어 `invite_submit` 이 나가지 않는다.
- TC-epic-20261104-029·042·115-2-002·003: 카카오 utm·키 없는 대역·결과 상자 버튼 골든이 옛 `sendScrap` 동작을 본다.

리뷰(`/review`) 1회차에서 고친 것:

- 궁합으로 옮겨 간 뒤 뒤로가기로 화면이 bfcache 에서 되살아나면 `pageshow`(`persisted`)에서 `navigating` 을 끈다. 끄지 않으면 폼이 잠긴 채 남는다.
- `sendDefault` 가 던져도 누름 처리기 밖으로 새지 않게 잡고 로그를 남긴다(콘솔 도메인 미등록 때).
- 지문 행만 남고 궁합이 없는 낡은 행 분기를 파일·D1 두 저장소에서 직접 보는 시험을 더했다.
- `docs/architecture.md` 4.3 에 0013 이관과 지우기 범위를 적었다.

리뷰에서 고치지 않고 남긴 것:

- 첫 제출이 저장된 뒤 응답이 끊겨 다시 내면 `existing` 이라 그 브라우저는 상대 결과의 소유권을 받지 못한다. 같은 생년월일을 아는 다른 사람이 소유권을 얻는 길을 열지 않으려고 `existing` 에는 소유권을 주지 않았다. 사람이 정할 일로 PR 에 적는다.
- SDK 무결성 값을 CDN 파일과 대조하려 했으나 이 세션의 권한에서 네트워크 받기가 막혔다.
- 지문에 장소 표시 이름이 들어가는 점, 키 없는 환경의 복사 버튼 첫 페인트 모양은 다음 PR 후보다.

테스트 계획은 TC-027 골든 차이를 PR 에 보고하고 고치는 일은 사람에게 묻게 했다. QA 소유 경로라 이 task 에서 고치지 않았다.
