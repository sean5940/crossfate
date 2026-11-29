<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: draft
epic-key: ko-omikuji-2026-11
task-id: TASK-1
input-docs:
  - .planning/epics/ko-omikuji-2026-11/brief.md
  - .planning/epics/ko-omikuji-2026-11/tasks/TASK-1.md
  - .planning/epics/ko-omikuji-2026-11/context/TASK-1.md
  - .planning/epics/ko-omikuji-2026-11/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 한국어 첫 화면에 뽑기 입구와 입구 클릭 이벤트를 두고 운영 빌드가 측정 ID 없이 나가지 못하게 한다

## 판정 요약

- 만드는 것: 첫 화면 `card_list` 다음 형제로 입구 묶음(안내 `p` + 링크 `a href="/omikuji"`)을 한국어에만 그린다. 링크 누름은 `omikuji_entry_click`(placement=home)을 보낸다. `release:build` 는 설치 전에 측정 ID 를 검사하고 빌드 뒤 산출물을 검사한다.
- 입구 자리: TASK-0a 확인 1 이 고른 대로 `HomeDashboard` 의 `card_list` 바로 다음이다. 확인 2(같은 페이지)라 `/`·`/ko` 모두 이 한 곳에서 나온다. 확인 5(CSP 없음)라 CSP 는 고치지 않았다.
- 문구 파일 자리: `apps/web/i18n/ko/ui.json` 에 키를 더하지 않았다. `i18n/messages.ts` 가 한국어 `ui.json` 을 타입 기준으로 삼아 다른 여덟 언어 판에 같은 키가 없으면 타입 검사가 깨진다. 영어 문구를 두지 않는 결정(ADR-0055 2.1)과 맞추려고 `apps/web/i18n/ko/home-omikuji-entry.json` 에 `homeOmikujiEntry.lead`·`homeOmikujiEntry.link` 를 둔다(선례 `ko/adUnlock.json`).
- 측정 ID 검사 자리: `build.mjs` 하나다. `build.mjs` 가 `measurement-id-check-cli.ts` 를 `node --experimental-strip-types` 자식 프로세스로 `env`(설치 전)·`bundle <.open-next/assets>`(cf:build 뒤) 두 번 부른다. 실행 파일을 따로 둔 까닭은 검사 모듈에 「직접 실행됐나」 경로 비교 가드를 두면 경로가 어긋날 때 검사가 종료 0 으로 건너뛰어지기 때문이다(리뷰 지적). `release:run`·`release:dev` 도 같은 `build.mjs` 로 빌드한다.
- 지금 판정할 것: 검사는 ADR-0055 2.3 대로 셸 환경의 `GA4_MEASUREMENT_ID` 만 본다. 저장소의 `apps/web/.env.production` 에 운영 측정 ID 가 이미 적혀 있어 `next build` 는 그 값을 산출물에 넣는다. 그래도 S6 빌드 셸에 값이 없으면 「빌드」 에서 멈춘다. `.env.production` 값도 받게 할지는 사람이 정한다(INDEX N절 운영자 몫 2와 같은 이야기).
- 화면 파일 위임: 프롬프트는 화면 파일을 opus subagent 에 맡기라고 했다. 이 task 의 화면 변경은 ADR-0055 2.1 과 `context/TASK-1.md` 10절이 클래스 문자열까지 정해 둔 세 파일이라 메인이 직접 썼다. 시각 품질은 S5 화면 검토가 본다.
- 남은 위험: V7 의 `seo_static.py` 는 이 판과 epic root 모두 같은 10건(`legal_link_missing` 포함)을 낸다. 첫 화면이 동적 렌더라 `.open-next` 에 `index.html` 이 없어서 나는 것이고 이 task 가 늘린 것은 0건이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 측정 ID 검사가 `.env.production` 값을 보지 않는다 | 사람(설계 승인자·운영자) | 그대로면 S6 빌드 셸에 `GA4_MEASUREMENT_ID` 를 넣는다. `.env.production` 도 받으려면 `build.mjs` 의 `env` 검사에 그 파일 값을 합치는 후속 변경이 필요하다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 커밋 1 `c9ef607e` 이벤트 표 | V3 첫째 시험, V4 지운 줄 0 | qmd MCP 연결 실패로 Grep·Read 로 대신했다 | 표를 먼저 고쳐 이 시험은 처음부터 통과했다. 표 시험(`events-epic-20261104`)은 기대값을 함께 고쳤다 | 테스트: `apps/web/lib/analytics/__tests__/events-omikuji-entry.test.ts`, `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`(기대 객체에 한 줄 더함)<br>테스트 이름: omikuji entry event params are allowlisted / 이벤트별 허용 값 표가 구획 펼침은 구획 키 전체이고 시기 문단 노출은 timing 하나다<br>케이스 판단: 허용 키 하나, 허용 밖 키 떨굼, 허용 밖 값·빈 값이면 null |
| 커밋 2 `bdbdab47` 문구·주소 | V6 | 위와 같다 | 스텁(늘 null)에서 `homeOmikujiEntryHref("ko")` 단언이 red 였다 | 테스트: `apps/web/components/home/__tests__/home-omikuji-entry.test.tsx`(커밋 3 에서 함께 들어감) |
| 커밋 3 `1bb0a237` 입구 묶음 | V2 TC-001~006, V3 둘째 시험, V8 | 위와 같다 | 스텁 판에서 시험 둘 모두 red 를 봤다 | 테스트: `apps/web/components/home/__tests__/home-omikuji-entry.test.tsx`, `apps/web/components/home/__tests__/home-omikuji-entry-link.test.tsx`<br>테스트 이름: omikuji entry only on korean home / 보통 누름은 omikuji_entry_click 을 placement=home 으로 한 번 보내고 /omikuji 로 이동한다 / 수정 키 누름 다섯 갈래<br>케이스 판단: 영어 첫 화면 입구 0개, 두 번 누름 이벤트 1건 |
| 커밋 4 `1336fbc5` 운영 빌드 검사 | V2 TC-008, V3 셋째 시험, V5 | 위와 같다 | 스텁 판에서 `reasonOf({})` 가 undefined 로 red 였다 | 테스트: `apps/web/scripts/release/__tests__/release-measurement-id.test.ts`, `apps/web/test-support/__tests__/adr-0055-exports.test.ts`(상태 표기를 「실제」 로 고침)<br>테스트 이름: release build requires measurement id<br>케이스 판단: 없음·빈 값·꼴 틀림·소문자, 하위 폴더 .js·.js 밖 파일·없는 폴더, 가짜 corepack 으로 설치 전 종료 1 |

| 커밋 6 `7ea489fb` 리뷰 수정: 링크 되살아남 | V2 TC-001·005 | 위와 같다 | pageshow 시험을 먼저 더해 「omikuji_entry_click 1건(기대 2)」 red 를 봤다 | 테스트: `apps/web/components/home/__tests__/home-omikuji-entry-link.test.tsx`<br>테스트 이름: 뒤로 가기로 페이지가 되살아나면(pageshow) 다시 누를 수 있다<br>케이스 판단: 기본 동작 막힘 여부(보통 누름 false, 수정 키 true) |
| 커밋 7 리뷰 수정: 검사 실행 파일 분리 | V5, V3 셋째 시험 | 위와 같다 | 배선 시험(꼴 틀림·맞는 값의 설치→빌드 순서)은 고치기 전에도 통과했다. 가드가 건너뛰는 갈래는 이 저장소 경로에서 재현되지 않았다 | 테스트: `apps/web/scripts/release/__tests__/release-measurement-id.test.ts`<br>케이스 판단: 맞는 값이면 가짜 corepack 기록이 install → cf:build 이고 산출물에 ID 가 없어 종료 1 |

- 리뷰: code-reviewer 소견 차단 1(뒤로 가기 뒤 링크 먹통)·권고 4·사소 2. 차단과 권고 1·3·4 를 고쳤다. 권고 2(`.env.production`)는 「판정 요약」 미결 사안으로 둔다. 사소 둘(클라이언트 청크에 문구 JSON 이 딸려 감, 폴더 읽기 실패도 `not_in_bundle` 로 보고)은 동작 문제가 아니라 두었다.
- 게이트: `gate_verify.sh --base origin/epic/ko-omikuji-2026-11` 가 `GATE_VERIFY_RESULT=green checks=4`(install·관련 시험·typecheck·lint). 래퍼가 task 모드라 전체 시험과 빌드는 epic → main 필수 CI 에 맡겼다. `cf:build`(같은 `next build` 포함)는 V7 에서 따로 돌아 통과했다.
- V2: `corepack pnpm test integration_test/acceptance/ko-omikuji-2026-11` 11파일 18건 통과, 실패 0, 건너뜀 0. `epic-20261102`·`epic-20261104` 는 172건 중 1 실패 `TC-epic-20261104-034` 하나다. `impl/TASK-0d.md` V4 의 epic root 실패 이름과 같다(새 red 0).
- V5: 셸에 `GA4_MEASUREMENT_ID` 가 없는 이 워커에서 `corepack pnpm --filter @crossfate/web release:build` 가 `빌드 실패: GA4_MEASUREMENT_ID 가 비었다` 를 내고 종료 1 로 끝났다. 설치 출력이 그 줄 앞에 없다.
- V7 ui_lint: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력 0줄(이 판). 0 이라 epic root 보다 늘 수 없다.
- V7 seo_static: `cf:build` 뒤 이 판 `errors=10 warnings=0`, epic root(`9cdfceaa`, 비교 worktree) 같은 10건. 찍힌 종류(`faq_missing`·`description_missing`·`jsonld_missing`·`legal_link_missing`·`og_missing`·`static_text_empty`·`title_missing`·`llms_missing`·`robots_missing`·`sitemap_missing`)가 두 판에서 같다. `page_title_duplicate`·`page_description_duplicate` 는 없다.
- 산출물 검사 폴더 확인: 이 판 `cf:build` 뒤 `.open-next/assets/_next/static/chunks/` 의 .js 하나에 `.env.production` 의 측정 ID 글자가 있었다. `bundle` 검사가 보는 폴더가 맞다.
- V8: `web_shot.py --out .shots/TASK-1 /` 가 `WEB_SHOT_RESULT=ok shots=3`. 375·1280·375 다크 모두 HTTP 200, scrollWidth 가 폭과 같고 콘솔 오류 0. 375 사진에서 입구 묶음이 기능 줄 아래, 유형 링크 위에 있다.
- TC 미리보기: `TC_PREVIEW=green tcs=8`.

## N. Notes

- 인수 시험(TC-003 브라우저)과 `web_shot.py` 가 띄운 `next dev` 가 `apps/web/tsconfig.json` 을 다시 쓴다. 커밋하지 않았다.
- 비교용 worktree `.worktrees/wt-ko-omikuji-2026-11-TASK-1-base` 는 `node_modules`·`.open-next` 가 남아 지우지 못했다.
