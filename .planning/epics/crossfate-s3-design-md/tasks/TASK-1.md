<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: crossfate-s3-design-md
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-crossfate-s3-design-md-001, REQ-crossfate-s3-design-md-002, REQ-crossfate-s3-design-md-006, REQ-crossfate-s3-design-md-007, UX-crossfate-s3-design-md-01]
tested-by: [TC-crossfate-s3-design-md-002, TC-crossfate-s3-design-md-003, TC-crossfate-s3-design-md-004, TC-crossfate-s3-design-md-011]
authors: []
decided-by: [ADR-0078, UXDR-0073]
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-1.md
  - .planning/epics/crossfate-s3-design-md/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 두 판 토큰과 공통 부품 한 벌을 만들고 산통 소재를 들인 뒤 첫 화면을 그 부품으로 다시 짠다

## 1. 목적

색은 토큰 모듈 하나에서 나오고, 버튼·조각·입력칸·화면 틀·언어 고르기는 부품 한 벌이 된다. 그 부품을 처음 쓰는 화면으로 한국어·영어 첫 화면을 UX-crossfate-s3-design-md-01 대로 다시 그린다. 다른 화면의 부품은 이 첫 화면을 기준으로 견준다(AC-crossfate-s3-design-md-002).

- 연결되는 brief 능력: REQ-001(두 판 색과 공통 부품), REQ-002(진입 카드 셋, 기능 입구, 문구, `layout`), REQ-006(언어 고르기와 말 길이), REQ-007(첫 화면의 정지 그림).
- 끝나면: 방문자가 첫 뷰에서 개인·그룹·궁합을 고르고, 열린 신년 운세와 뽑기로 바로 들어간다. 모든 화면이 기기 설정에 맞는 판의 바탕·글자색과 새 서체로 그려진다.

## 2. 범위

일은 토큰 → 부품과 틀 → 소재 반입 → 첫 화면 차례로 한다. 뒤의 것이 앞의 것을 import 한다.

- 영향 모듈·디렉토리 (추정):
  - 토큰: `apps/web/lib/design/kr-tokens.ts`(정본), `apps/web/lib/newyear/kr-tokens.ts`(재수출), `apps/web/app/globals.css`
  - 부품: `apps/web/components/ui/`. 원본은 `apps/web/components/newyear/kr-ui.tsx`·`NewyearFrame.tsx`·`NewyearNav.tsx` 의 꼴이다.
  - 틀: `apps/web/app/[locale]/layout.tsx`(CSS 변수, `next/font`, 외부 글꼴 `<link>` 제거), `SiteFooter`(`data-frame-chrome`, 「취소 정책」 라벨), `apps/web/i18n/{ko,en}/frame.json`
  - 언어: `apps/web/lib/i18n/language-links.ts`, `apps/web/lib/i18n/stretch.ts` 와 문구를 불러오는 자리
  - 소재 반입: 루트 `scripts/import-santong-kit.mjs`(이 task 가 새로 만든다. `scripts/import-newyear-kit.mjs` 와 같은 꼴), `apps/web/public/omikuji/santong/`(`santong.glb`·`santong.webp`·`santong-top.webp`·`sangaji.webp`·`manifest.json`), `apps/web/public/omikuji/grade/`(GFX-01 svg, GFX-02 를 `lottie-web` 이 읽는 JSON 으로 푼 것)
  - 첫 화면:
    - `apps/web/app/[locale]/page.tsx`
    - `apps/web/components/home/`: `HomeDashboard`·`HomeOmikujiEntry` 를 새 배치로 바꾸고 까치·누적 수·가격 절 부품을 지운다
    - `apps/web/lib/home/feature-entries.ts`·`layout.ts`
    - `apps/web/components/newyear/NewyearEntryBand.tsx`: 기능 입구 조각으로 대신한다
    - `apps/web/i18n/{ko,en}/home-jogakbo.json` 과 첫 화면 자주 묻는 질문 원본
  - 시험: 위 모듈의 단위 시험, `apps/web/components/home/__tests__/`, 기존 `lib/newyear/__tests__/kr-tokens.test.ts`·`test-support/__tests__/adr-0077-exports.test.ts`
- 명시적 제외 (non-goals): 뽑기·결과(TASK-3), 나머지 화면의 부품 교체와 옛 부품 삭제(TASK-4), 옛 `omikuji-box.glb` 삭제(TASK-3), OG 그림 색(`PASTEL_TOKENS`), 만세력·일진·택일 입구(화면이 없어 `path: null`), 첫 화면 밖의 결제 문구.
- 건드리면 회귀 나는 것:
  - 공통: 신년 화면 셋의 색·서체·낙관, OG 그림의 `KR_COLORS`, `languageLinksFor`, 동의 배너의 `data-sdlc-consent="accept"`, `LocaleSignalBeacon`, 옛 부품이 읽는 `--color-*` 변수(TASK-4 까지 남긴다)
  - 첫 화면: 배포 전 링크 대상, 이어받은 Key(`ux.epic_20261102.01.*`·`ux.home_first_screen_ac.01.*`·`ux.ko_omikuji_2026_11.01.*`), 동의 전 전송 0건, JSON-LD 와 화면이 함께 쓰는 문답, 제목과 메타

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 소재 원본이 Product 저장소에만 있다(INDEX N절 열린 점 1).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/crossfate-s3-design-md/tokens.test.ts` 에서 TC-crossfate-s3-design-md-002 가 green 이다(AC-crossfate-s3-design-md-001 의 토큰 몫, 층 widget).
- [ ] V2: 단위 시험이 부품 계약을 본다. `Button` 은 `href` 가 있으면 `<a href>` 이고 `data-ui="button-<variant>"`·반경 4px, `Patch` 는 `data-ui="patch"`·반경 0·그림자 없음, `LanguageLinks` 는 `data-language-links` 안에 `aria-current="true"` 인 지금 언어와 언어마다 `<a href hreflang>` 하나, `ScreenFrame` 은 머리·서랍·바닥 내비에 `data-frame-chrome` 을 단다.
- [ ] V3: `languageAlternateHref` 단위 시험이 네 갈래를 본다. 등록표에 짝이 있는 유형 페이지, 라우트만 있는 입력 화면(`/birth`), 영어에 없는 `/omikuji`(영어 첫 화면), 한국어로 돌아오는 `/en` 이다.
- [ ] V4: `stretchMessages` 단위 시험이 글 길이 1.5배 이상, 키 집합 같음, `{자리표시자}` 와 태그 보존을 본다. `CF_TEXT_STRETCH` 가 없으면 배율은 1 이다.
- [ ] V5: `git grep -n "fonts.googleapis.com\|fonts.gstatic.com" -- apps/web/app apps/web/components` 가 0줄이다. 서체는 `next/font` 로 빌드 때 받는다.
- [ ] V6: `node scripts/import-santong-kit.mjs <소재 디렉토리> --check` 가 `manifest.json` 의 sha256 과 파일이 같다고 끝난다. `santong.glb` 의 glTF 노드에 `Santong`·`Stick` 이 있다.
- [ ] V7: `corepack pnpm test apps/web/lib/newyear apps/web/components/newyear` 가 green 이고, 신년 `KR_COLORS` 가 `KR_TOKENS.light` 와 같은 값이라는 시험이 있다.
- [ ] V8: `corepack pnpm test test/acceptance/crossfate-s3-design-md/home.test.ts` 에서 TC-crossfate-s3-design-md-003 이 green 이다(AC-crossfate-s3-design-md-003, 층 integration). 두 언어 모두 조각 셋의 아래 끝이 844px 안이고 가격·결제·환불 글이 0개다.
- [ ] V9: 같은 명령에서 TC-crossfate-s3-design-md-004 가 green 이다(AC-crossfate-s3-design-md-004, 층 integration). 배포 전 링크 대상이 모두 남고 `home_view` 가 `layout`=`jogakbo` 로 1건, `home_card_click` 이 조각마다 1건 나간다.
- [ ] V10: 같은 명령에서 TC-crossfate-s3-design-md-011 이 계속 green 이다(AC-crossfate-s3-design-md-004 의 동의 갈래, 층 integration).
- [ ] V11: `openFeatureEntries` 단위 시험이 셋을 본다. 신년 라우트가 있으면 언어마다 `/newyear` 입구 하나, 라우트 표에서 빼면 0개, `path` 가 null 인 세 기능은 늘 0개다.
- [ ] V12: 첫 화면 서버 렌더 단위 시험에서 UX-01 4절 표의 Key 가 하나씩 있고 `<canvas>` 는 0개다. 채운 주 행동은 개인 조각 하나다.
- [ ] V13: 390x844 와 1280x800 을 밝은 판·어두운 판으로 찍은 첫 화면 넷을 PR 본문에 붙이고 brief 4.1 의 배치(조각 순서, 두 단 560 | 336, 왼쪽 기준선 304)와 다른 점을 적는다.
- [ ] V14: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.

층: widget(TC-002)·integration(TC-003·004·011)·단위.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md

토큰·부품·소재:

- 색 hex, 대비 표, 글자 단계, 버튼 높이, 솔기, 부품 규칙의 정본 사본은 brief 4.5 다. 표에 없는 색을 만들지 않는다.
- 기본 갈래: Source 의 신년 토큰은 ADR 과 꼴이 다르다(`KrTheme = "day" | "night"`, `krCssVariables()` 가 객체). ADR 6절 꼴을 새 정본 모듈에 두고, 신년 파일은 값을 재수출하면서 기존 이름(`krThemeCss`·`KR_THEMES`·`KrRoleVar`)을 호출부가 그대로 쓰게 남긴다. 두 판을 가르는 역할 변수(`--kr-bg` 등)는 공통 부품도 같은 표를 쓴다(ADR-0078 2.1).
- 기본 갈래: `KR_TOKENS.light` 와 `.dark` 는 같은 키 집합이다. 판마다 값이 갈리지 않는 색은 같은 hex 를 두 판에 둔다(TC-002 의 두 판 키 검사).
- 기본 갈래: ADR 이 적은 `apps/web/scripts/import-korean-kit.ts` 는 없다. 있는 신년 반입 스크립트의 인자와 `--check` 꼴을 따라 새 스크립트를 둔다(ADR-0078 2.8 의 뜻은 같다).
- 기본 갈래: 소재 원본에 닿지 못하면 나머지를 끝내고 V6 만 남긴 draft PR 로 올린다. 비슷한 모델이나 그림을 지어내지 않는다. 첫 화면 뽑기 입구의 산통 그림 자리는 크기와 대체 텍스트만 잡아 둔다.
- 승인 조건(2026-12-22 S3 디자인 승인): 바닥 링크 이름은 지금 운영 이름을 그대로 둔다. 한국어는 「취소·환불 정책」 이고 영어는 「Cancellation & Refund Policy」 다. 승인 질문이 구현할 때 지금 이름으로 되돌리겠다고 밝혔고 사용자가 승인했다. 이 조건이 이 파일 2절의 「취소 정책」 라벨, ADR-0078 2.5, 화면 명세, test-plan TC-003 의 라벨 문장보다 앞선다. 대상 `/legal/refund` 도 그대로다. 「결제」·「환불」 0개 규칙은 이 링크의 글만 빼고 첫 화면 나머지 전체에 건다.
- `next/link` 대신 `<a href>` 를 쓰는 곳은 언어 고르기뿐이다(ADR-0078 2.3).

첫 화면:

- 기본 갈래: 신년 입구는 이미 `NewyearEntryBand` 로 첫 화면에 있다. 새 기능 입구 조각이 그 자리를 대신하고 입구가 둘이 되지 않게 한다. 그 부품이 보내던 신년 에픽의 이벤트가 있으면 보내는 자리를 새 조각으로 옮긴다. `home_card_click` 은 보내지 않는다(ADR-0078 2.5·2.6).
- 기본 갈래: 새 기능 둘(토정비결, 띠·삼재)은 `/newyear` 입구 하나가 덮는다(ADR-0078 N절 상류 확인 요청 1 의 (가)).
- 기본 갈래: 그룹 조각은 지금 `isPhaseReleased("group")` 이 닫히면 그리지 않는다. 그 판정을 그대로 두고 닫히면 궁합 조각이 한 줄을 다 쓴다. AC-003 은 열린 상태에서 잰다.
- 기본 갈래: 맨 위 알림 띠(`NoticeBanner`) 글에 「결제」·「환불」·금액이 있으면 첫 화면에서는 그 낱말이 없는 한 줄과 전문 링크로 보인다. 전문은 링크 대상에 그대로 남긴다(AC-crossfate-s3-design-md-003).
- 기본 갈래: 문답에서 가격·「결제」·「환불」 이 든 문장만 뺀다. JSON-LD 도 같은 원본을 읽으므로 함께 바뀐다(UX-01 3절).
- 기본 갈래: UX-01 1절의 링크 대상 표와 확인표 4번이 다르면 배포 전 대상을 더 남기는 쪽으로 한다(AC-crossfate-s3-design-md-004).
- 배포 전 첫 화면 렌더 스냅숏이 있으면 이 PR 에서 다시 뽑는다.
