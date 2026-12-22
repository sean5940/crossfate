<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: global-reach-10k
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-reach-10k-004, REQ-global-reach-10k-005, REQ-global-reach-10k-006, REQ-global-reach-10k-007, UX-global-reach-10k-01]
tested-by: [TC-global-reach-10k-011, TC-global-reach-10k-012, TC-global-reach-10k-013, TC-global-reach-10k-014, TC-global-reach-10k-015, TC-global-reach-10k-016, TC-global-reach-10k-017, TC-global-reach-10k-018, TC-global-reach-10k-019]
decided-by: [ADR-0076, UXDR-0067, UXDR-0072]
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/context/TASK-2.md
  - .planning/epics/global-reach-10k/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 공유 표지, 세션 첫 화면 유입 비콘, 공유 노출·누름 이벤트

## 1. 목적

ADR-0076 2.4~2.7 을 구현한다. 네 공유 화면의 공유 링크에 `share=<surface>` 표지 하나를 붙인다. 루트 레이아웃의 `EntryViewBeacon` 이 세션 첫 화면의 유입 길을 동의한 세션에 한 번 `entry_view` 로 보낸다. 공유 묶음이 처음 보일 때 `share_view`, 공유 수단을 누를 때 `share_click` 을 보낸다.

- 연결되는 brief 능력 (Capability): REQ-global-reach-10k-004(공유 표지), 005(유입 길), 006(공유 노출·누름), 007(동의와 개인 값 없음), 화면 UX-global-reach-10k-01.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 GA4 에서 유입 길(share·search·direct·other)과 공유 노출·누름을 화면별로 센다. 공유 링크를 받은 사람은 표지 없는 링크와 같은 화면을 본다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/lib/share/share-marker.ts`·`apps/web/lib/analytics/entry-source.ts`: 몸통.
  - `apps/web/components/analytics/EntryViewBeacon.tsx`: 몸통. `apps/web/app/[locale]/layout.tsx` 의 `ConsentProvider` 안에 `<EntryViewBeacon />` 한 줄(local-expressions 의 `LocaleSignalBeacon` 과 같은 층).
  - `apps/web/components/share/ShareViewTracker.tsx`: 몸통(`TrackOnFirstView` 감싸기).
  - `apps/web/lib/analytics/events.ts`: 세 이벤트 값 표의 거르기가 `sanitizeEventParams` 로 실제로 돈다.
  - 공유 묶음 셋 `apps/web/components/ShareBar.tsx`·`apps/web/components/invite/SendLinkBox.tsx`·`apps/web/components/omikuji/OmikujiShareBox.tsx`: `surface` 가 있을 때의 표지와 `share_click`.
  - 네 공유 화면이 `surface` 를 넘기고 바깥 요소 하나를 `ShareViewTracker` 로 감싼다: `apps/web/components/omikuji/OmikujiResultActions.tsx`(뽑기 결과), `apps/web/app/[locale]/result/[id]/page.tsx`(개인 결과), `apps/web/app/[locale]/match/[id]/page.tsx`·`apps/web/app/[locale]/invite/[id]/page.tsx`(궁합), `apps/web/app/[locale]/group/[id]/page.tsx`(그룹). 실제 자리는 `impl/TASK-0a.md` 확인 5 표를 따른다.
  - 엔지니어 소유 단위 시험: ADR 6절 단위 시험 가운데 넷(`share marker appends one surface and keeps other query bytes`, `entry classification share > search > direct > other, same host is null`, `search engine referrers include google ccTLDs and exclude gemini.google.com`, `entry beacon step waits on null consent and drops on denied`)을 `apps/web/**/__tests__/` 아래에 둔다. `apps/web/test-support/__tests__/adr-0076-exports.test.ts` 의 스텁 확인 단언 가운데 `withShareMarker`·`entryViewParams` 줄을 지운다. 나가는 공유 주소를 글자로 견주는 엔지니어 단위 시험이 있으면 기대값을 `withShareMarker(<지금 기대값>, <surface>)` 로만 바꾼다(ADR-0076 2.7).
  - 구현 문서 `.planning/epics/global-reach-10k/impl/TASK-2.md`.
- 명시적 제외 (non-goals):
  - 등록표·사이트맵·hreflang·해설 묶음·본문 겹침(TASK-1). `apps/web/server/seo/`·`apps/web/server/guides/`·`apps/web/content/guides/`·`apps/web/components/guides/`·`apps/web/lib/i18n/language-links.ts`.
  - 새 공유 수단(카카오톡 버튼 등)과 공유 버튼 문구·자리 변경(PRD N절, UXDR-0067). 신년 운세 공유 표지(PRD 6절).
  - 기존 utm·공유 ID 의 변경. 기존 공유 이벤트 지우기.
  - 표지를 화면 그리기에 쓰는 일. 표지를 읽는 곳은 `EntryViewBeacon` 하나다(ADR-0076 2.4).
  - 인수 시험 파일(QA 소유). CI workflow·`ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정):
  - 동의 전 미전송, `trackEvent` 줄, `TrackOnFirstView` 인스턴스당 한 번(ADR-0024·0027).
  - 기존 공유 이벤트(`omikuji_share_view`·`omikuji_share`·`match_share_box_view`·`match_share_click` 등)의 이름·매개변수·횟수.
  - 공유 묶음의 Key·버튼 수·DOM 순서와 복사 뒤 상태 줄(UXDR-0072).
  - Worker 착지 측정(ADR-0034)과 `/` → `/ko` 307(ADR-0074).
  - `LocaleSignalBeacon` 과 `locale_switch` 이벤트.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: ADR-0076 2.4~2.7·6절(사본 `context/TASK-2.md`), analytics-spec EVT-01~05(사본 같은 파일). TASK-0a 확인 표의 5·6·7·8.

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. 2절의 단위 시험 넷이 그 안에서 통과한다. 층: static·unit·widget.
- [ ] V2: 공유 표지 인수 시험이 green 이다. `corepack pnpm test test/acceptance/global-reach-10k/share-marker.test.ts test/acceptance/global-reach-10k/share-links.test.tsx` 에서 TC-global-reach-10k-011·012·013 이 모두 통과한다. 층: integration·widget.
- [ ] V3: 유입 비콘 인수 시험이 green 이다. `corepack pnpm test test/acceptance/global-reach-10k/entry.test.ts test/acceptance/global-reach-10k/entry-beacon.test.tsx` 에서 TC-global-reach-10k-014·015·016 이 모두 통과한다. 층: integration·widget.
- [ ] V4: 공유 이벤트와 동의 인수 시험이 green 이다. `corepack pnpm test test/acceptance/global-reach-10k/share-events.test.tsx test/acceptance/global-reach-10k/consent.test.tsx` 에서 TC-global-reach-10k-017·018·019 가 모두 통과한다. 층: widget.
- [ ] V5: 앞 에픽 공유·이벤트 회귀. `corepack pnpm test test/acceptance/omikuji-draw-i2 test/acceptance/omikuji-draw-i3 test/acceptance/omikuji-draw-i4 test/acceptance/omikuji-draw-i5 test/acceptance/omikuji-draw-i6 test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3 test/acceptance/epic-20261115-2 test/acceptance/epic-20261104 test/acceptance/epic-20261220 test/acceptance/local-expressions integration_test/acceptance/omikuji-draw integration_test/acceptance/epic-20261115-2` 가 모두 green 이다. TASK-0d 가 표지 꼴로 고친 앞 에픽 공유 주소 시험(`impl/TASK-0a.md` 확인 8 표)이 이 목록 밖 디렉토리에 있으면 그 디렉토리도 함께 돌린다. 사이트맵 쪽 앞 에픽 시험은 TASK-1 몫이라 보지 않는다. 층: integration·widget.
- [ ] V6: 비콘 배선. `git grep -n "EntryViewBeacon" -- 'apps/web/app/'` 가 정확히 한 줄이고 그 줄이 `ConsentProvider` 를 쓰는 레이아웃 파일 안이다. 배포 뒤 운영 GA4 디버그 보기 확인(TC-global-reach-10k-020, `phase: post_deploy`)은 사람 서명 몫이다. 층: static.
- [ ] V7: 운영 빌드와 S6 사전 검사. `corepack pnpm --filter @crossfate/web release:build` 가 성공한다. 그 뒤 두 검사가 각각 0건이다. 층: static.
  - `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app`
  - `~/.ai-config/rust-bin/aic-ui-lint apps/web`
- [ ] V8: 변경 범위. `git diff --name-only epic/global-reach-10k...HEAD` 가 2절 「영향 모듈·디렉토리」 의 경로만 보인다. `apps/web/server/seo/`·`apps/web/server/guides/`·`apps/web/content/guides/`·`apps/web/components/guides/`·`test/acceptance/`·`integration_test/acceptance/`·`.github/` 경로가 0줄이다. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/stacks/nextjs/ui-guidelines.md, ~/.ai-config/references/ui-quality.md
- 기본 갈래: 공유 묶음 자리는 ADR 의 `components/share/ShareBar.tsx`·`components/share/SendLinkBox.tsx` 가 아니라 Source 의 `components/ShareBar.tsx`·`components/invite/SendLinkBox.tsx` 다. 이름과 동작은 ADR 6절 그대로다(ADR-0076 2.4 「TASK-0a 가 확인해 위 표를 고친다」).
- 기본 갈래: 한 화면에 같은 surface 의 공유 묶음이 둘이면(궁합의 `ShareBar`·`SendLinkBox`) 확인 5 표가 정한 바깥 요소 하나만 `ShareViewTracker` 로 감싼다(ADR-0076 2.6 둘째 불릿).
- 기본 갈래: 그룹 결과에 카카오 갈래가 없으면 만들지 않는다(ADR-0076 2.4 표, PRD N절).
- 기본 갈래: 확인 7 이 「granted 이지만 gtag 가 아직 없으면 `trackEvent` 가 버린다」 이면 `EntryViewBeacon` 이 `AnalyticsLoader` 의 불러옴 뒤에 보낸다(ADR-0076 N절 확인 7). 판정 요약에 적는다.
- 기본 갈래: 일곱 값 밖 페이지가 첫 화면이면 `page_type` 칸 없이 `entry`·`lang` 만 보낸다. 상류 확인 1 의 지금 답 (가)다(ADR-0076 N절 상류 확인 요청 1, 테스트 계획 1.2 E13).
- 기본 갈래: 「공유」 가 시트 없는 브라우저에서 복사로 대신하면 `method` 는 link 다. 시트를 닫아도 system 으로 센다(ADR-0076 2.6 셋째 불릿).
- 기본 갈래: 공유 묶음에 보이는 주소 글은 `displayShareUrl(withShareMarker(…))` 이다. 기존 utm·공유 ID 를 보이는 글에서 줄이는지는 지금 `displayShareUrl` 규칙 그대로다(ADR-0076 2.6 넷째 불릿).
- 남은 위험: 같은 GA4 세션 안 새 탭 직접 열기로 `entry_view` 가 두 번 나갈 수 있다(ADR-0076 3절 리스크 첫 줄). 판정 기록 몫이다.
