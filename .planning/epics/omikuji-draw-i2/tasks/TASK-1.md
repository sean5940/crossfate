<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: todo
epic-key: omikuji-draw-i2
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-omikuji-draw-i2-002, REQ-omikuji-draw-i2-004, REQ-omikuji-draw-i2-007, REQ-omikuji-draw-i2-008, UX-omikuji-draw-i2-03]
tested-by: [TC-omikuji-draw-i2-004, TC-omikuji-draw-i2-007, TC-omikuji-draw-i2-013, TC-omikuji-draw-i2-016, TC-omikuji-draw-i2-017, TC-omikuji-draw-i2-019, TC-omikuji-draw-i2-020, TC-omikuji-draw-i2-022, TC-omikuji-draw-i2-023]
decided-by: [ADR-0041, UXDR-0033]
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
  - .planning/epics/omikuji-draw-i2/context/TASK-1.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-1: 문구 풀을 단계마다 5편 이상으로 늘리고 결과별 미리보기 PNG 를 미리 그려 두며, 결과별 공유 페이지(화면·메타·찾을 수 없음·재 상태)와 처리방침 새 판·지난 판 화면을 만들고 불태우기 이벤트 값 표를 넓힌다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i2-002 의 문구 풀(5편 이상, 흉 금지 표현), REQ-omikuji-draw-i2-004(결과별 공유 페이지·미리보기 메타·404), REQ-omikuji-draw-i2-007(처리방침 새 판·이전 판 링크), REQ-omikuji-draw-i2-008 의 `omikuji_shared_view` 와 이벤트 값 표, 화면 UX-omikuji-draw-i2-03 의 상태(default·burned·empty)와 Key. ADR-0041 2.1(문구 풀)·2.3·2.4·2.8·2.9. 원문 사본은 `context/TASK-1.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 공유 주소 `/omikuji/s/<공유 ID>` 를 연 사람이 그 뽑기의 날짜·단계·화선지 판·풀이 요약과 「나도 뽑아 보기」 를 보고, 링크 미리보기에 그 단계×글 조합의 800×400 그림이 뜬다. 없는 공유 ID 는 404 와 안내다. 처리방침 화면 첫머리에 바뀐 점 요약과 2026-11-06 판 링크가 있다. 결과 화면에서 공유 주소를 만드는 일은 TASK-2 다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 문구 풀: `apps/web/content/omikuji/verses.ko.ts`(단계마다 `retired` 가 아닌 글 5편 이상, 앞 증분 `no` 는 그대로 두고 이어 붙인다), `apps/web/server/omikuji/verses.ts` 의 `OMIKUJI_MIN_VERSES_PER_GRADE = 5`·`validateOmikujiVerses`·`HYUNG_FORBIDDEN_TERMS`(UX-02 1절 첫 목록, `context/TASK-1.md` 2절). 하한과 글을 같은 커밋에서 바꾼다(ADR 2.10).
  - 미리보기: `apps/web/scripts/omikuji-preview/`(`render.mts`, 글꼴과 라이선스 글, 수묵화 PNG 원본), `apps/web/package.json` 의 `omikuji:previews` 스크립트와 개발 의존 `satori`·`@resvg/resvg-js`, 결과물 `apps/web/public/omikuji/og/v1/<grade>-<no>.png`·`burned.png`·`manifest.json`(2.4). 비인수 시험 `omikuji preview assets match pool` 을 `apps/web/server/omikuji/__tests__/omikuji-i2.test.ts` 에 더한다.
  - 공유 페이지: `apps/web/components/omikuji/OmikujiShared.tsx`·`OmikujiShareNotFound.tsx`·`OmikujiBurnedView.tsx`(02·03 공용), 라우트 `apps/web/app/[locale]/omikuji/s/[shareId]/page.tsx`(`renderOmikujiSharedPage`·`generateMetadata`·기본 export, `force-dynamic`)와 `not-found.tsx`. 공유 페이지는 등록표·사이트맵·llms.txt 에 넣지 않는다.
  - 처리방침: 앞 증분이 뽑기 문단을 넣은 한국어 판 파일(`apps/web/i18n/legal/KR.ko.json` 과 TASK-0a 기록 (사)의 판), `apps/web/i18n/legal/editions.ts` 의 `legalEditionHref`·`findPastEdition`, 지난 판 라우트 `apps/web/app/[locale]/legal/[slug]/editions/[date]/page.tsx`, 기존 약관 화면(`app/[locale]/legal/[slug]/page.tsx`)의 첫머리 바뀐 점 요약·이전 판 링크. 시행일 `updatedAt` 은 PR 을 만든 날의 KST 날짜를 적는다(배포일로 맞추는 일은 배포 체크리스트 2.11 배포 전 5, 운영자).
  - 이벤트 값 표: `apps/web/lib/analytics/events.ts` 의 `reward_offer_view`·`reward_ad_start` 값에 `omikuji_burn`·`omikuji_result`, `reward_ad_granted` 의 허용 키에 `surface`(값 `omikuji_result` 하나)와 타입 합(2.9). 상세 풀이 갈래(`surface` 없는 `reward_ad_granted`)가 지금처럼 나가게 `sanitizeEventParams` 를 고친다.
  - 위 값·판 목록·이벤트 키 집합을 글자로 견주는 비인수 시험(`apps/web/**/__tests__/`)의 기대값에 이 에픽 항목만 더한다(ADR 2.10).
- 명시적 제외 (non-goals): 공유 ID 저장소·`loadSharedView`·문구·Key·뽑기 이벤트 일곱의 표(TASK-0a 가 채웠다). 결과 화면·뽑기 화면·저장 이미지·`loadResultView`(TASK-2). 불태우기 저장소·처리기·컴포넌트(TASK-3). 영어 판 처리방침(바꾸지 않는다). 인수 시험 경로(QA 소유). `ultra.config.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 글의 `no`·내용(130일 안의 옛 기록이 같은 글을 읽는다), `drawOutcome` 의 확률표, 사이트맵·llms.txt·robots·공개 페이지 등록표(seo-geo-aeo·type-intro-pages-32 시험), 다른 약관·다른 나라 판, ad-open-global 상세 풀이 이벤트(`reward_ad_granted` 의 `{ product, locale }`), age-limit-off 가 같은 판 파일에 넣은 문단, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 수묵화 원본 일곱 장(앞 증분 ADR-0035 자산, S4a 때 `apps/web/public/omikuji/` 가 없었다)과 붓글씨·제목 글꼴 파일(OFL). TASK-0a 기록 (가)·(나)를 본다. 수묵화 원본이 epic root 에 없으면 미리보기의 수묵화 자리를 빈 화선지로 두고 그린 뒤 PR 본문과 `impl/TASK-1.md` 에 「수묵화 없이 그림」 이라고 적는다(자산이 오면 운영자가 스크립트를 다시 돌린다, INDEX N절 사람 대기). 그림을 지어내지 않는다. 개발 의존을 더하는 명령이 무인 권한에서 막히면 `BLOCK_REASON=needs_human` 으로 멈추고 막힌 명령을 적는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 에서 TC-omikuji-draw-i2-004·007·013·020 이 통과하고 건너뜀이 0 이다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i2/task1-events.test.tsx` 에서 TC-omikuji-draw-i2-016·017·019 가 통과하고 건너뜀이 0 이다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji verses valid`·`omikuji preview assets match pool` 이 통과한다. `corepack pnpm test test/acceptance/ad-open-global` 의 실패 수가 epic root 보다 늘지 않는다(PR 본문에 앞뒤 수를 적는다).
- [ ] V4 [static]: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web --stack nextjs` 출력에 `OmikujiShared`·`OmikujiShareNotFound`·`OmikujiBurnedView`·`omikuji/s/` 를 담은 줄이 0개다. `git diff --name-only epic/omikuji-draw-i2 -- apps/web/i18n/legal` 의 파일이 TASK-0a 기록 (사)의 한국어 판 파일과 `editions.ts` 뿐이다.
- [ ] V5 [device]: 로컬 개발 서버에서 시드한 공유 주소 하나를 375·1280 폭으로 찍고(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0, 첫 화면 안에 「나도 뽑아 보기」 가 보이는지와 미리보기 PNG 두 장(길·흉 하나씩)을 PR 본문에 붙인다. TC-omikuji-draw-i2-022(device_manual)는 S5 사람 서명, TC-omikuji-draw-i2-023(device_manual, `phase: post_deploy`)은 배포 뒤 사람 서명 대상이다. 이 task 는 두 TC 원문의 확인 순서를 PR 본문에 적는 것까지 한다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 문구 풀과 미리보기를 한 task 에 둔 까닭: 미리보기 입력 해시가 풀에서 다시 계산되므로 글을 고치는 task 가 같은 PR 에서 그림을 다시 그려야 `omikuji preview assets match pool` 이 선다(ADR 2.4).
- 이벤트 값 확장을 이 task 에 둔 까닭: TC-017 이 그 값과 이 task 의 `omikuji_shared_view` 를 함께 보고, TC-011(TASK-3)의 머리 단언이 그 값에 기댄다. TASK-3 은 이 task 에 deps 로 기댄다.
- 공유 페이지 재 상태(`OmikujiBurnedView`)를 이 task 가 만드는 까닭: TC-016 (2) 가 메모리 저장소에 태운 기록으로 재 상태 공유 페이지의 이벤트를 본다. 결과 화면의 재 상태(TASK-2 가 이 컴포넌트를 import 한다)와 불태우기 흐름(TASK-3)은 이 컴포넌트를 함께 쓴다.
- 남은 위험: 문구 풀 서른다섯 편 남짓은 S4b 워커가 짓는다. 흉 금지 표현·해요체 검사는 시험이 막지만 글의 질은 S5 화면 확인과 사람이 본다. satori 가 붓글씨 글꼴이나 webp 를 다르게 그리면 PNG 원본 경로를 쓴다(ADR 2.4).
