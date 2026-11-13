<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: todo
epic-key: epic-20261102
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261102-001, REQ-epic-20261102-002, REQ-epic-20261102-003, REQ-epic-20261102-006, REQ-epic-20261102-007, REQ-epic-20261102-008, REQ-epic-20261102-009, NFR-epic-20261102-01, UX-epic-20261102-01]
tested-by: [TC-epic-20261102-001, TC-epic-20261102-002, TC-epic-20261102-008, TC-epic-20261102-009, TC-epic-20261102-010, TC-epic-20261102-011, TC-epic-20261102-012, TC-epic-20261102-029]
decided-by: [ADR-0023, UXDR-0019]
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
  - .planning/epics/epic-20261102/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 메인이 서버 렌더 때 결과 수를 500ms 상한·10분 캐시로 읽어 기능 카드 목록(ko 셋, en 둘)과 함께 그린다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0023 2.1(결과 수)·2.2(기능 카드)와 6절의 `server/home/*`·`components/home/*`·메인 `page.tsx`(원문 사본 `context/TASK-0a.md` 2·3절), UX-epic-20261102-01(`brief.md` 5.1, 문구 `context/TASK-1.md` 2절), UXDR-0019 의 01 행.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 메인(`/`·`/en`)을 연 방문자가 소개 제목·안내 한 줄 아래에서 저장소에 지금 남은 개인·궁합 결과 수의 합(100 이상이고 제때 읽었을 때만)과 같은 꼴의 기능 카드(ko 개인 운세·그룹 운세·궁합, en 개인 운세·궁합)를 본다. 카드 링크는 `homeCardHref` 주소다. 결과 수 조회가 실패하거나 500ms 를 넘겨도 메인은 카드만으로 정상 응답한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/home/reading-count-source.ts`: D1 구현(개인 결과 표·궁합 표 `select count(*)` 두 문장 한 batch)과 파일 구현(같은 두 집합 항목 수). 표 이름과 섞임은 TASK-0a 대응표를 따른다. `getReadingCountSource()` 는 `apps/web/lib/db/index.ts` 의 `store()` 위.
  - `apps/web/server/home/reading-count.ts`: 합, 하한 100, 500ms 겨루기, 늦게 끝난 값 캐시, 10분 TTL, 실패·초과 뒤 60초 쉼, 동시 요청 한 조회 공유, `HOME_READING_COUNT=off` 끄기, throw 하지 않음, 실패 때 서버 로그 한 줄, `resetReadingCountCache`. 시각은 `Date.now()`.
  - `apps/web/components/home/{messages.ts,home-cards.ts,HomeDashboard.tsx,HomeCardLink.tsx,home-page-element.ts}` 와 `apps/web/i18n/<locale>/` 의 `home.*` 키(ko·en 값은 `context/TASK-1.md` 2절 글자 그대로). `formatReadingCountLine` 은 `Intl.NumberFormat('ko-KR'|'en-US')`.
  - `HomeDashboard`: ADR-0023 6절 문서 순서와 Key, 카드 셋은 같은 컴포넌트·같은 클래스, 이름 `h2`, 장식 꺾쇠 `aria-hidden`, 숫자 span 에 `tabular-nums`, 실선 줄 목록(그림자·둥근 상자 없음, hover·focus 때만 올린 면과 포커스 고리, UXDR-0019). 안에 `TrackOnMount event="home_view"` 를 둔다(지금은 TASK-0a 스텁이라 아무것도 내지 않는다).
  - `HomeCardLink`: 이 task 에서는 `href`·`data-ux-key`·`className`·`children` 을 단 `a` 만 그리고 누름을 가로채지 않는다. `trackEventThen` 으로 넘기는 누름 처리는 TASK-2 가 더한다(그 전에 가로채면 스텁이 이동을 막는다).
  - `apps/web/app/[locale]/page.tsx`: `export const dynamic = 'force-dynamic'`, `readingCount = await getHomeReadingCount()`, 기존 머리 블록(`h1` 제목·부제·리드·「what」 목록·위쪽 「무료로 내 운세 보기」 CTA 와 그 안내 줄)을 `HomeDashboard` 하나로 바꾼다. `NoticeBanner`, JSON-LD, 메타데이터·대표 주소, 그 아래 요소(해설 글 링크·why·체계 소개·궁합 소개·FAQ·아래쪽 CTA)는 그대로 둔다(INDEX N절 상류 확인 요청 4 의 기본값).
- 명시적 제외 (non-goals): GA4 이벤트 전송과 카드 누름 처리(TASK-2), 생년월일 입력 쪽 시작 표시(TASK-3), 동의 배너와 쿠키 설정 링크(TASK-6), 결과 저장 꼴·결과 지우기 동작, 메인의 SEO 메타·JSON-LD·사이트맵 값, 테스트 파일.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): seo-geo-aeo 메인 시험(메타·JSON-LD·대표 주소, 테스트 계획 5절. 「무료로 내 운세 보기」 버튼을 찾는 기존 시험이 있으면 그 단언이 깨지는 것은 TASK-0b·QA 몫으로 PR 본문에 적는다), 개정 공지 배너(`termsNotice`), 결과 지우기(ADR-0018) 동작, `corepack pnpm build`(측정 ID 빈 값).

## 3. 의존성

- 선행 task: TASK-0m(스텁·인수 테스트·지원 모듈이 epic root 에 있다)
- 외부 자원·결정: 표 이름·섞임·저장 메서드는 TASK-0a 대응표. 메인 위쪽 블록의 바꿀 범위는 INDEX N절 상류 확인 요청 4 의 답이 기본값과 다르면 그 답을 따른다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261102` 에서 TC-epic-20261102-001·002(카드 꼴·로케일별 카드·en 그룹 링크 0)·008(두 저장소 구현의 합 1,235, 문구에 「명」·people 없음)·009(99 이면 줄 없음, 100 이면 갱신 뒤 보임)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 TC-epic-20261102-010(조회 실패 때 null·정상 렌더·로그 1줄·60초 쉼)·011(2초 지연에도 1초 안 렌더, 늦은 값 캐시)·012(60분 뒤 510)·029(결과 수 판과 끈 판의 렌더 중앙값 차 100ms 이하, `메인 렌더 중앙값:` 줄을 PR 본문에 옮긴다)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 출력에서 이 task 가 바꾼 파일의 위반 줄이 0 이다(base 의 기존 위반은 PR 본문에 그대로 옮겨 적는다).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. 깨진 앞 에픽 메인 시험이 있으면 그 이름과 까닭(옛 CTA 를 찾는 단언)을 PR 본문에 적고 이 task 를 blocked 로 둔다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 메인은 지금도 `await connection()` 으로 요청마다 그린다. `dynamic = 'force-dynamic'` 을 더해도 정적→동적 비용은 새로 생기지 않는다(`context/TASK-0a.md` 5절).
- TC-epic-20261102-003(개인 운세 카드 누름 → 생년월일 입력)은 카드 누름 처리(TASK-2)와 `02.intent_form` 감쌈(TASK-3)이 있어야 서서 TASK-3 이 V 로 둔다. TC-022·023(이벤트)은 TASK-2 다.
- 결과 수 줄의 숫자만 주 행동 색·굵게이고 문장은 본문 크기다(UXDR-0019). 큰 숫자 히어로로 만들지 않는다.
