<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-14
last-reviewed: 2026-12-14
status: draft
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-1
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 색인 판정 함수·등록표 밖 페이지 noindex·운영 빌드 소유 확인 검사·운영 확인 CLI

## 판정 요약

- 만드는 것:
  - `apps/web/server/seo/indexability.ts` 의 스텁을 실제 판정 함수로 바꿨다. 런타임 import 0 을 지켜 HTML·XML 은 정규식으로 읽는다.
  - `/birth` 페이지 metadata 에 `robots: NOINDEX_ROBOTS` 를 더했다. 등록표 밖 대상은 이 페이지 하나다(TASK-0a 확인).
  - 운영 빌드가 두 소유 확인 값 없이 나가지 못하게 했다. `build.mjs` 가 설치 전에 `site-verification-check-cli.ts env` 를 돌리고 `run.ts` 의 `REQUIRED_BUILD_ENV` 에 두 이름을 더했다.
  - 운영 확인 CLI `apps/web/scripts/ops/seo-index-check.ts` 를 구현했다. 운영 기록 검사(`server/seo-ops/records.ts`)는 ADR-0064 2.5 의 덧붙인 열과 「색인 조건 확인」 표를 본다.
- 지금 판정할 것:
  - CLI 는 tsx 없이 `node` 로 돈다(task 기본 갈래). 상대 import 에 `.ts` 를 붙였다.
  - 소유 확인 env 검사를 측정 ID 검사 앞에 두었다. 측정 ID 검사끼리의 순서는 그대로다. V4 출력에 두 이름이 보이게 하려는 것이다.
  - 첫 화면은 `force-dynamic` 이라 미리 그린 HTML 이 없다. 그래서 `homeHtmlHasVerification` 은 null 을 내고 빌드 산출물 검사는 건너뛴다(TASK-0a 확인 5).
  - 「검색 도구」 표의 덧붙인 줄은 seo-geo-aeo 의 AC-025·026·033 검사에서 뺀다. 그 검사는 도구마다 한 줄과 상태 "성공" 을 요구하는데 ADR-0064 줄은 `success|error|pending` 을 쓴다.
  - `checkSitemapUrl` 은 canonical 과 사이트맵 주소를 `URL.href` 로 맞춰 비교한다. Next 는 루트 canonical 을 `https://crossfate.app`(끝 `/` 없음)으로 내고 사이트맵은 `https://crossfate.app/` 을 쓴다(TASK-0d 구현 문서 「남은 위험」).
  - CLI 는 페이지를 Google 소유 확인 봇 UA(`Mozilla/5.0 (compatible; Google-Site-Verification/1.0)`)로 받는다. robots.txt·sitemap.xml 만 ADR-0064 2.3 의 두 UA 로 받는다. Next 16 은 `HTML_LIMITED_BOT_UA_RE` 에 걸리는 UA 에만 메타데이터를 `<head>` 에 막아 넣는다. curl 로 받으면 동적 페이지의 robots·소유 확인 `<meta>` 가 스트리밍으로 `<head>` 밖에 와 거짓 실패가 난다(사전 리뷰에서 찾음).
- 남은 위험:
  - 운영 빌드 산출물 검사(`home` 모드)가 실패하면 빠진 쪽과 상관없이 두 이름을 다 찍는다. 첫 화면이 동적이라 지금은 이 갈래를 건너뛴다.
  - `REQUIRED_BUILD_ENV` 를 `release:dev` 도 쓰므로 미리보기 단계도 두 소유 확인 값이 있어야 돈다.
  - 이 워커에서는 Playwright 브라우저 설치와 `cf:build` 가 권한으로 막혔다. V5 화면 찍기와 V6 의 `aic-seo-static` 은 돌리지 못했다. 화면 파일 변경은 `/birth` 의 robots 한 줄과 import 뿐이다.
  - 운영에서 사이트맵·robots 가 일부 user-agent 에 403 이면 앞단 설정 문제다. 코드가 고칠 일이 아니라 운영자 확인 몫이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V5 화면 찍기·V6 `aic-seo-static` 미실행 | 브라우저·cf:build 를 돌릴 수 있는 환경 | `aic-web-shot --out .shots/TASK-1 /` 와 `cf:build` 뒤 `aic-seo-static` 을 HEAD·에픽 루트에서 잰다 |
| 배포 뒤 확인 TC-005·008·009·010 | 운영자 | PR 본문 「배포 뒤 확인」 의 명령을 돌리고 서명한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `aic-gate-verify run --base origin/epic/ko-omikuji-2026-11-i2-redo` → `GATE_VERIFY_RESULT=green checks=4`(설치·관련 시험·typecheck·lint. 하네스가 gates 에서 `release:build` 를 뺐다)<br>V2 충족 · integration `integration_test/acceptance/ko-omikuji-2026-11-i2-redo` 8파일 20건 통과, 건너뜀 0<br>V3 충족 · unit 세 이름이 `apps/web/server/seo/__tests__/indexability.test.ts`·`apps/web/scripts/release/__tests__/release-site-verification.test.ts`·`apps/web/scripts/ops/__tests__/seo-index-check.test.ts` 에 있다<br>V4 충족 · 값 없이 `release:build` 종료 1, 첫 줄 `빌드 실패: GOOGLE_SITE_VERIFICATION 가 비었다`, 설치 출력 없음<br>V5 부분 · `apps/web/components` diff 0, `apps/web/app` diff 는 robots·import 두 줄. 화면 찍기는 브라우저 설치가 막혀 못 함<br>V6 부분 · `aic-ui-lint apps/web` 0줄(HEAD·에픽 루트 같음). `cf:build` 가 막혀 `aic-seo-static` 은 못 돌림<br>V7 · PR 본문 「배포 뒤 확인」<br>V8 충족 · 금지 경로 변경 0 | 미사용(관계 질의 없이 task 가 파일을 지정함) | base(f7a61a9d) worktree 에 새 시험 4파일을 복사해 스텁 위에서 돌림 → 4파일 6건 red. HEAD 에서 green | 테스트: unit 4파일 신규 `apps/web/server/seo/__tests__/indexability.test.ts`(판정 함수)·`apps/web/scripts/release/__tests__/release-site-verification.test.ts`(운영 빌드 검사)·`apps/web/scripts/ops/__tests__/seo-index-check.test.ts`(운영 확인 CLI, 페이지 UA)·`apps/web/server/seo-ops/__tests__/records-indexability.test.ts`(운영 기록 덧붙인 열과 색인 조건 표 꼴 검사)<br>기존 시험 수정: `apps/web/scripts/release/__tests__/release-measurement-id.test.ts`(build.mjs 자식 env 에 시험용 소유 확인 값. 새 검사가 측정 ID 검사보다 먼저 멈추는 것을 막음)·`apps/web/test-support/__tests__/adr-0055-exports.test.ts`(`ReleaseBuildEnvError.variable` 타입 기대를 세 이름의 합으로 넓힘)·`apps/web/test-support/release.ts`(시험 world 기본 env 에 시험용 소유 확인 값)<br>테스트 이름: 필수 게이트 시험 셋 이름 그대로, 나머지는 한국어 동작 문장<br>케이스 판단: 함수마다 참·거짓 쌍, CLI 는 정상·문제 넷·403·요청 실패(종료 2)·인자 오류, 루트 끝 슬래시 canonical<br>모킹: 네트워크 대신 가짜 fetcher, 설치 대신 PATH 앞 가짜 corepack<br>주석 문체: 동료에게 말하는 한국어 통제 문장 |

## N. Notes

- 앞 에픽 인수 시험 회귀 확인. seo-geo-aeo 는 모두 통과했다. 실패한 셋은 base(f7a61a9d)에서도 같은 이름으로 실패한다.
  - `ko-omikuji-2026-11/tc-003-overflow-browser`: Playwright 브라우저 실행 파일이 없다.
  - `ko-omikuji-2026-11/tc-009-prior-omikuji`: `epic-20261119-i2` 의 TC-014·015(뽑기 연출 타이밍)가 실패한다.
  - `epic-20261104/prior-acceptance`: 브라우저 시험 셋과 fortune-calendar TC-025·050·051 이 실패한다.
- `aic-web-shot` 이 개발 서버를 띄우며 `apps/web/tsconfig.json` 을 고쳐 썼다. 에픽 루트 내용으로 되돌렸다.
- 시험에는 `test-google-token`·`test-naver-token` 만 쓴다. 실제 소유 확인 값은 어디에도 적지 않았다.
