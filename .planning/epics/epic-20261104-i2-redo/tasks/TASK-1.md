<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: epic-20261104-i2-redo
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261104-i2-redo-001, REQ-epic-20261104-i2-redo-002, REQ-epic-20261104-i2-redo-003, UX-epic-20261104-i2-redo-01, UX-epic-20261104-i2-redo-02, UX-epic-20261104-i2-redo-03]
tested-by: [TC-epic-20261104-i2-redo-001, TC-epic-20261104-i2-redo-002, TC-epic-20261104-i2-redo-003, TC-epic-20261104-i2-redo-004, TC-epic-20261104-i2-redo-005, TC-epic-20261104-i2-redo-006, TC-epic-20261104-i2-redo-007, TC-epic-20261104-i2-redo-008, TC-epic-20261104-i2-redo-009]
decided-by: [ADR-0060, UXDR-0055]
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-1.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-i2-redo-TASK-1-679681a10510
---

# TASK-1: 카카오톡 보내기를 운영에서 켜고 초대 제출을 서버에서 한 번만 받는다

## 1. 목적

이 증분의 제품 변경 전부를 한 task 로 맡는다(ADR-0067 기본). 공유 상자 세 곳(잠긴 궁합·연 궁합·결과)에 카카오톡 버튼을 Worker 비밀 키와 SDK 준비 여부로 그리고, 초대 제출을 D1 `invite_submissions` 선점으로 한 번만 받으며, 초대 폼의 제출 중 꺼짐과 저장 실패 알림을 둔다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261104-i2-redo-001·002·003, 화면 UX-epic-20261104-i2-redo-01·02·03, ADR-0060 2.1·2.2, UXDR-0055(사본 `context/TASK-1.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영 키가 들어간 뒤 보내는 사람이 궁합·결과 화면에서 카카오톡으로 바로 보낸다. 키가 없거나 SDK 가 실패하면 버튼만 빠진다. 받은 사람이 같은 값을 두 번 내도 궁합은 하나이고 저장 실패면 값을 지킨 채 다시 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 카카오: `apps/web/lib/share/kakao.ts`(스텁을 실제로: `kakaoShareArgs`, SDK 판·SRI 상수), `apps/web/lib/share/useKakaoShare.ts`(스크립트 한 번만 넣기, `integrity`·`crossOrigin="anonymous"`, 오류·`KAKAO_SDK_TIMEOUT_MS` 초과·`init` 예외면 `unavailable`, `Share.sendDefault` 가 함수면 `ready`).
  - 공유 상자: `apps/web/components/ShareBar.tsx` 의 `MatchShareBox`·`ShareBar` 가 `kakaoKey` 와 `useKakaoShare` 상태로 카카오 버튼을 그린다(UXDR-0055 배치). 지금의 `window.Kakao.Share.sendScrap` 갈래와 카카오 링크의 `tagShareUrl(…, 'kakao')` 를 걷는다. 복사·기기 공유의 utm 은 그대로다.
  - 서버 렌더: `apps/web/app/[locale]/match/[id]/page.tsx`(`MatchShareBox` 두 자리)와 `apps/web/app/[locale]/result/[id]/page.tsx`(`ShareBar`, `kakaoUxKey` `ux.epic_20261104_i2_redo.02.share_kakao`)가 `kakaoJsKey()` 를 넘긴다.
  - 초대 중복 거르기: 새 마이그레이션 `apps/web/migrations/0013_invite_submissions.sql`(ADR-0060 2.2 의 1 그대로). `apps/web/lib/db/types.ts` 의 `Store` 에 선점·읽기·궁합 쓰기를 한 번에 하는 메서드를 더하고 `d1.ts`(`batch`)와 `file.ts` 둘 다 구현한다. `apps/web/lib/invite/submission.ts` 의 `inviteInputKey` 를 실제로(`"v1:" + sha256 hex`, 키 이름순 JSON). `apps/web/lib/birth-submit.ts` `submitMatch` 와 `apps/web/app/actions.ts` `createMatch` 가 `created` 를 돌려준다. 지운 궁합을 가리키는 낡은 선점은 지우고 한 번 더 한다(2.2 의 3.3).
  - 지우기·보관: `deleteReading` 과 `purgeExpired`(d1·file 둘 다, `lib/db/retention.ts` 포함)가 같은 batch 에서 그 궁합을 가리키는 `invite_submissions` 행도 지운다.
  - 초대 폼: `apps/web/components/invite/InviteFormClient.tsx` — 제출 중 `aria-busy="true"`·입력 `readOnly`·버튼 `disabled`, 5초 다시 켜기 타이머(`NAVIGATION_HOLD_MS`) 제거, `created === false` 면 이벤트 없이 이동, 저장소 오류나 promise 거부면 값 유지·다시 켜기·제출 버튼 바로 위 `role="alert"`(`ux.epic_20261104_i2_redo.03.submit_error`). 기본 상태 마크업은 바꾸지 않는다.
  - 문구: `apps/web/i18n/<locale>/ui.json` 아홉 곳에 `invite.submitStoreError`(ko 는 UX-03 3절 문장 그대로, 다른 언어는 같은 뜻 번역).
  - 시험 도움: `apps/web/test-support/epic-20261104/forms.ts` 의 `'fail'` 모드가 새 쓰기 길(선점 batch)도 실패시키게 한다. `FormSubmitObservation` 꼴은 바꾸지 않는다.
  - 엔지니어 소유 단위 시험: `apps/web/components/__tests__/match-share-box.test.tsx`, `apps/web/components/invite/__tests__/invite-form-client.test.tsx` 를 새 동작에 맞추고 `kakaoShareArgs`·`kakaoJsKey`·`inviteInputKey`·선점 저장소 메서드·지우기의 단위 시험을 더한다.
- 명시적 제외 (non-goals): 인수 시험(`test/acceptance/`·`integration_test/acceptance/`, QA 소유)과 앞 에픽 골든(TASK-2). 이미 생긴 중복 궁합 행 정리(PRD 6절). 카카오 맞춤 템플릿·`buttons`. 새 GA4 이벤트. `.github/`. `ultra.config.json`. Product 저장소. 운영 키 넣기와 카카오 콘솔 등록(운영자 몫).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 궁합·결과 화면 서버 렌더 마크업(카카오 버튼은 하이드레이션 뒤에만, seo-geo-aeo `private-match`·`private-result` 골든), 초대 화면 기본 상태 마크업, 복사·기기 공유의 utm 표지(ADR-0034), `match_share_box_view`·`match_share_click` 이름·매개변수, 동의 전 GA4 금지(ADR-0024), 기존 마이그레이션 0001~0012 와 기존 표, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지).
- 외부 자원·결정: ADR-0060 2.1·2.2, UXDR-0055, 화면 명세 01·02·03 3절 문구(사본 `context/TASK-1.md`). TC 원문은 `context/TASK-0d.md` 3절. TASK-0a 확인 기록 `impl/TASK-0a.md`.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 마지막 줄 `corepack pnpm build` 는 `release.json` 의 `build.command` 와 같다.
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` 에서 TC-epic-20261104-i2-redo-001~009 가 모두 통과하고 건너뜀이 0 이다(widget: 001·002·003·004·006·009, integration: 005·007·008). TC-010 은 TASK-2 몫이라 이 V 에서 판정하지 않는다.
- [ ] V3: 단위 시험이 새 동작을 본다. `corepack pnpm test apps/web/lib apps/web/components` 가 통과하고 그 안에 (가) `kakaoShareArgs` 가 `buttons` 없는 `feed` 이고 링크 두 칸이 받은 주소 그대로, (나) `inviteInputKey` 가 `/^v1:[0-9a-f]{64}$/` 이고 키 순서에 무관, (다) 선점 메서드가 같은 (초대, 지문) 두 번째 호출에 `existing` 과 같은 궁합 id 를 돌려주고 지운 궁합이면 새로 만든다, (라) `deleteReading`·`purgeExpired` 뒤 그 궁합을 가리키는 `invite_submissions` 행이 0 이다를 단언하는 시험이 있다. d1 과 file 저장소 둘 다 (다)·(라)를 본다.
- [ ] V4: 서버 렌더 골든이 그대로다. `corepack pnpm test test/acceptance/seo-geo-aeo/` 에서 `private-match`·`private-result` 골든을 단언하는 시험의 결과가 이 task 를 시작할 때와 같다(시작 때 결과를 「판정 요약」 에 적는다). `private-invite` 골든은 TASK-2 가 다시 뽑는다.
- [ ] V5: 옛 카카오 길과 빌드 변수 키가 없다. `git grep -n -e sendScrap -e NEXT_PUBLIC_KAKAO -- apps/web/components apps/web/lib apps/web/app` 출력이 비어 있다. `git grep -n "kakao" -- apps/web/components/ShareBar.tsx` 의 줄에 `tagShareUrl` 이 없다.
- [ ] V6: 화면 코드 품질. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 가운데 이 task 가 바꾼 파일(`git diff --name-only epic/epic-20261104-i2-redo` 와 겹치는 경로)의 줄이 0 이다. 카카오 버튼은 DESIGN.md 보조 버튼 면 토큰만 쓰고 카카오 노란색·새 색 리터럴을 쓰지 않는다(UXDR-0055).
- [ ] V7: 범위 밖을 고치지 않았다. `git diff --name-only epic/epic-20261104-i2-redo` 에 `test/acceptance/`, `integration_test/acceptance/`, `.github/`, `__golden__/` 아래 경로가 없다. `apps/web/migrations/` 아래 바뀐 파일은 새 파일 `0013_invite_submissions.sql` 하나다.
- [ ] V8: PR 본문에 운영 반영 전 운영자 몫(카카오 콘솔 두 도메인 목록에 `https://crossfate.app` 등록, `wrangler secret put KAKAO_JS_KEY`)과 배포 뒤 TC-epic-20261104-i2-redo-011 서명 절차, 롤백(`wrangler secret delete KAKAO_JS_KEY`)을 적는다(ADR-0060 2.4).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 구현 task 를 하나로 두었다. 카카오와 초대 거르기는 영향 경로가 겹치지 않지만 합쳐도 한 세션 양(제품 코드 어림 600~900줄)이라 나누지 않았다(sdlc-plan 처리 절차 4). 시간이 모자라면 카카오(V2 의 001~004) 커밋을 먼저 두고 이어받게 PR 에 적는다.
- 시험 D1 `sqliteD1()` 의 `batch` 는 트랜잭션이 아니다(`context/TASK-0a.md` 4절 확인 7). 운영 D1 `batch` 는 트랜잭션이다. 선점 실패 뒤 행이 남지 않음을 시험 D1 에서 보려면 선점 INSERT 를 batch 첫 문장에 두어 충돌이면 뒤 문장이 돌지 않게 한다. TC-005 (2) 동시 제출이 시험 D1 에서 흔들리면 저장소 구현을 비틀지 말고 「판정 요약」 에 적고 진행한다(근거 ADR-0060 2.2 의 5).
- 카카오 SDK 판과 SRI 는 TASK-0a 확인 3 의 기록을 쓴다. 기록이 비었으면 카카오 개발자 문서(https://developers.kakao.com/docs/latest/ko/javascript/getting-started)의 최신 안정판과 그 문서가 적은 integrity 값을 쓰고 「판정 요약」 에 출처를 적는다. 값을 지어내지 않는다.
- 결과 화면 카카오 누름 이벤트: TASK-0a 확인 2 의 기록대로다. 결과 화면 공유 이벤트가 없으면 결과 카카오 버튼은 이벤트를 보내지 않는다(ADR-0060 2.1 의 5, analytics-spec N절).
- 앞 에픽 인수 시험(epic-20261104 TC-029·042, epic-20261115-2 TC-002·003)과 seo-geo-aeo TC-010 은 이 task 뒤 red 일 수 있다. 고치는 것은 QA task TASK-2 다. 이 task 의 V 는 그 시험의 통과를 요구하지 않는다.
- `forms.ts` 의 `'fail'` 모드를 고칠 때 epic-20261104 TC-027·TC-008(이 에픽) 이 기대는 관측(`outcome.ok` false, `errors` 종류 `store`, `created` 0)을 바꾸지 않는다.
- 운영 마이그레이션 적용은 프로젝트 릴리스 러너와 사람 promote 관문 몫이다(ADR-0060 2.4, release.json `target: none`). 이 task 는 파일만 더한다.
- 남은 위험: 운영 키·콘솔 등록이 맞는지는 TC-011(배포 뒤 서명)에서만 드러난다.
