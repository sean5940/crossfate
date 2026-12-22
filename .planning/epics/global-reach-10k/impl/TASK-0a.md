<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: global-reach-10k
task-id: TASK-0a
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/tasks/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 색인·이어 읽기·공유 표지·유입 비콘 인터페이스 스텁과 확인 기록

## 판정 요약

- 만드는 것: ADR-0076 6절의 공개 이름을 빈 몸통으로 연다. ADR N절 확인 1~10 의 답을 이 문서에 적는다. 화면과 사이트맵은 그대로다.
- 지금 판정할 것: task 2절 밖의 시험 파일 하나를 고친 것을 받아들일지 정한다. `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts` 가 이벤트 허용 값 표 전체를 글자로 견준다. 표에 이벤트 셋을 더하면 이 시험이 깨져 기대값에 같은 셋을 더했다. 기존 칸은 그대로다.
- 남은 위험: 그룹 공유 상자에는 `surface` 를 받을 칸이 없다(확인 5). 궁합 공유 상자는 이미 노출 관찰자를 하나 쓴다(확인 8). 둘 다 공유 동작을 채우는 TASK-2 가 풀어야 한다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| V6 문언은 2절 경로만 허용하는데 기존 이벤트 표 시험 한 파일을 더 고쳤다 | PR 리뷰 | 이 예외를 받아들이거나 다른 길을 정한다 |
| 그룹 공유 상자 `GroupInviteLink`·`LinkActions` 가 TASK-2 범위 목록에 없다 | TASK-2 | 두 파일을 범위에 넣고 `surface` 를 받게 한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 스텁(커밋 77030a0b) | V2·V3 충족 · unit `apps/web/test-support/__tests__/adr-0076-exports.test.ts`<br>V4 충족 · static `git diff` 로 `apps/web/app/` 0줄, `public-pages.ts` 지운 줄 0 | 새 이름이라 기존 호출자가 없다. 기존 파일은 더한 줄 중심이라 묻지 않았다 | 스텁을 쓰기 전의 red 는 보지 못했다. 그때 고른 명령(`corepack pnpm exec vitest run <파일>`)이 권한에서 거부됐다. 뒤에 `PAGE_KIND_LOCALES.omikuji` 를 `["ko"]` 로 잠깐 바꿔 「언어 표는 모든 종류가 enabled 다」 가 실패하는 것을 보고 되돌렸다. 다른 단언은 red 를 따로 보지 않았다 | 테스트: `apps/web/test-support/__tests__/adr-0076-exports.test.ts`<br>테스트 이름: 점검함. 보는 동작을 한국어 문장으로 적었다<br>케이스 판단: 이름·시그니처·상수 값·빈 몸통 네 묶음. 이벤트 거르기는 선택 칸 생략과 표 밖 값 두 경계를 본다<br>주석 문체: 점검함 |
| 이벤트 표 기대값(커밋 07bcf266) | V1 의 red 1건을 고침 · unit | 해당 없음 | 전체 게이트가 고치기 전 이 시험을 red 로 냈다(1 failed, 1163 passed) | 테스트: `apps/web/lib/analytics/__tests__/events-epic-20261104.test.ts`<br>테스트 이름: 바꾸지 않음<br>케이스 판단: 기존 전체 대조 시험의 기대값에 새 이벤트 셋만 더했다<br>주석 문체: 더한 주석 없음 |
| 확인 기록(이 문서) | V5 충족 · static 확인 표 10줄, QA 표 4칸<br>V6 부분 충족 · static 2절 밖 파일 1개(위 미결 사안). 인수 시험·`.github/` 는 0줄 | 해당 없음 | 해당 없음 | 테스트: 없음(문서) |

## N. Notes

### 확인 표 (ADR-0076 N절 1~10)

확인 1·3·9 의 실측은 커밋하지 않은 탐침 시험 `apps/web/test-support/__tests__/zz-probe.test.ts` 로 쟀다. 재고 나서 지웠다.

- 명령: `aic-gate-verify run --base origin/epic/global-reach-10k --only apps/web/test-support/__tests__/zz-probe.test.ts`
- 환경: `GLOBAL_LAUNCH=on`, `ENABLED_LOCALES=ko,en`, `SEO_GEO_AEO_INDEXING=on`, `NEXT_PUBLIC_SITE_URL=https://crossfate.example`

| 확인 | 답 | 근거 |
|---|---|---|
| 1 색인·대체 언어 감사 | 사이트맵 주소 116개에서 문제 0건. 한국어만 내는 종류는 `omikuji`·`type_index` 둘이다. 이 둘이 `['ko']` 후보이고 나머지는 `'enabled'` 다. 등록표를 거치지 않고 `languages` 를 내는 페이지는 0건이다. 등록표 밖 `omikuji/s/[shareId]` 는 `{ canonical }` 만 낸다 | 위 탐침 명령. `apps/web/server/seo/public-pages.ts`, `alternates.ts`, `sitemap-entries.ts`. `apps/web/app` 의 `alternatesMetadata(`·`languages:` Grep |
| 2 문제 줄과 고침 짝짓기 | 문제 줄이 0건이라 짝지을 고침이 없다. 확인 주소 20개도 따로 고칠 줄이 없다 | 확인 1 과 같은 명령 |
| 3 비교 라우트와 결과 안내 | 비교·체계 페이지 파일이 있다. 두 언어 판 모두 `start_lead`·`start_link`·`compare_block`·`TypeLinkBlock` 이 없다. 끝에 `/birth` 로 가는 CTA 만 있다. 해설 글에는 `start_lead`·`start_link` 가 있다. `comparePageElement` 는 없어서 새로 만들었다 | `apps/web/app/[locale]/compare/[slug]/page.tsx`, `apps/web/app/[locale]/system/[slug]/page.tsx`, `apps/web/components/guides/GuideArticleView.tsx`, `apps/web/test-support/page-elements.tsx` |
| 4 요약의 출처 | 해설 글은 `article.summary` 다. 체계·비교는 각 `page.tsx` 안 비공개 함수 `descriptionOf` 다. 체계는 `fmt(ui.systemPage.metaDescription, { name, tagline })`, 비교는 `fmt(ui.comparePage.metaDescription, { left, right, tagline })` 를 낸다. 밖에서 부르려면 꺼내야 한다 | 확인 3 의 페이지 파일 둘, `apps/web/content/guides/articles.ko.ts`·`articles.en.ts` |
| 5 공유 상자와 수단 | 아래 「QA 에게 넘길 값」 1번 표다. 그룹에는 카카오가 없다. 그룹 상자 `GroupInviteLink`·`LinkActions` 에는 `surface` 칸이 없다. `SendLinkBox` 는 궁합 결과가 아니라 초대 화면이 쓴다 | `apps/web/app/[locale]/result/[id]/page.tsx:375`, `match/[id]/page.tsx:320`·`:366`, `invite/[id]/page.tsx:125`, `group/[id]/page.tsx:133`, `apps/web/components/fortune-calendar/LinkActions.tsx` |
| 6 `share` 쿼리 | 읽는 제품 코드가 0건이다. 이름 `share` 를 그대로 쓴다 | `apps/web` 의 `*.ts`·`*.tsx`·`*.mjs` 에서 `get("share")`·`searchParams.share`·`?share=` Grep |
| 7 gtag 앞 이벤트 줄 | 그렇다. 동의했는데 gtag 가 없으면 줄에 넣고 불러온 뒤 `flushQueuedEvents` 로 보낸다. 거부면 줄을 비운다 | `apps/web/lib/analytics/client.ts:62-93`·`:151`, `apps/web/components/analytics/AnalyticsLoader.tsx:71` |
| 8 주소를 글자로 견주는 시험 | 아래 「확인 8 의 시험 파일」 이다 | `test/acceptance`·`integration_test/acceptance`·`apps/web` Grep 과 원문 읽기 |
| 9 본문 출처와 겹침 수 | 아래 「확인 9 의 겹침」 이다. 다시 쓸 문단은 언어마다 38개라 120 을 넘지 않는다 | 위 탐침 명령. `apps/web/i18n/ko`·`en` 의 `systems.json`·`compares.json`, `apps/web/lib/systemGuide.ts`, `apps/web/lib/compareGuide.ts` |
| 10 언어 고르기 줄 | 컴포넌트가 없다. 손으로 정하는 링크도 없다 | `apps/web` 에서 `language-links`·`LanguageLinks`·`kr-language`·`languageLinksFor` Grep. 이번에 만든 파일과 그 시험만 나온다 |

확인 1 의 한계는 둘이다.

- `runIndexCheck` 가 스텁이라 같은 판정을 탐침 안에서 따로 계산했다.
- 페이지 모듈 렌더와 `generateMetadata` 로 쟀다. 실제 HTTP 헤더(`x-robots-tag`)와 리다이렉트는 보지 않았다.

종류별 주소 수(한국어/영어)는 home 1/1, system 4/4, compare 6/6, type_index 1/0, type 32/32, omikuji 1/0, legal 3/3, guide_index 1/1, guide 10/10 이다.

### 확인 8 의 시험 파일

나가는 공유 주소를 글자로 견주는 인수 시험이다. 주소에 `share` 표지를 붙이면 기대값이 깨질 수 있다.

| 파일 | 견주는 것 |
|---|---|
| `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` | 183행이 보이는 주소와 복사한 주소를 견준다. 259행은 직접 복사 칸이 `omikujiShareUrl` 과 같은지 본다 |
| `test/acceptance/epic-20261104/task5-match-share.test.tsx` | 보낸 주소가 `tagShareUrl` 결과와 글자까지 같은지 본다(118~121행) |
| `test/acceptance/epic-20261115-2/share-result-box.test.tsx` | utm 을 뗀 주소를 골든과 견준다 |
| `test/acceptance/epic-20261115-2/share-match-box.test.tsx` | 골든과 `matchShareUrl` 둘 다와 견준다 |
| `test/acceptance/epic-20261115-2/share-group-box.test.tsx` | 골든과 견준다. 경로는 `invitePath` 와 견준다 |
| `test/acceptance/epic-20261115-2/share-invite-box.test.tsx` | 골든과 견준다. 초대 화면이라 표지를 붙일 때만 깨진다 |

- 위 네 파일의 골든은 `test/acceptance/epic-20261115-2/__golden__/share-urls.before.json` 이다. `support/split-tag.ts` 는 utm 셋만 떼므로 `share` 조각이 남는다.
- `test/acceptance/omikuji-draw-i3/task1-server.test.ts` 와 `integration_test/acceptance/epic-20261115-2/share-tag.test.ts` 는 주소 함수만 본다. 화면에서 표지를 붙이면 영향이 없다.
- `task5-match-share.test.tsx` 의 TC-042 는 관찰자의 threshold 목록이 `[0.5]` 하나이기를 바란다. `ShareViewTracker` 가 둘째 관찰자를 달면 부딪힌다.
- 단위 시험 후보: `apps/web/components/__tests__/match-share-box.test.tsx`, `apps/web/components/omikuji/__tests__/omikuji-result.test.tsx`·`share-actions.test.ts`, `apps/web/components/fortune-calendar/__tests__/group-display-pieces.test.tsx`, `apps/web/app/__tests__/omikuji-result-route.test.ts`, `apps/web/server/omikuji/__tests__/omikuji.test.ts`·`omikuji-i2.test.ts`·`omikuji-i3.test.ts`, `apps/web/lib/traffic/__tests__/share-tag.test.ts`.

사이트맵과 공개 주소 목록을 견주는 시험이다.

- `integration_test/acceptance/seo-geo-aeo/` 의 `sitemap`·`canonical-alternates`·`english-smoke-targets`·`env`·`locale-paths`·`private-release`·`robots-llms` 시험(`support/public-urls.ts` 의 `expectedPublicUrls`)
- `integration_test/acceptance/type-intro-pages-32/task2-hub.test.ts`
- `test/acceptance/omikuji-draw-i4/task1-result-server.test.ts:150`
- `test/acceptance/local-expressions/locale-route-path.test.ts`

### 확인 9 의 겹침

`main` 안의 `p`·`li`·`dd`·`blockquote`·`td` 를 ADR 2.9 정규화로 견줬다. 다른 체계·비교 목록과 CTA, 해설 글의 `start_lead` 는 뺐다.

| 언어 | 체계·비교 10쪽의 문단 | 겹침 묶음(페이지 짝) | 겹친 글 | 다시 쓸 문단 |
|---|---|---|---|---|
| 한국어 | 258 | 58 | 25종(`p` 7, `td` 18) | 38 |
| 영어 | 258 | 58 | 25종(`p` 7, `td` 18) | 38 |

- 「다시 쓸 문단」 은 겹친 글마다 나온 쪽수에서 1 을 뺀 합이다.
- 해설 글 10쪽을 더한 20쪽(문단 316개)에서도 겹침 수는 같다.
- 겹친 `p` 7종은 모두 틀 문구나 이름이다. `usageTitle` 라벨, 출처 줄, `togetherTitle` 라벨, 체계 이름 넷이다. 이들을 틀 문구로 표시하면 다시 쓸 글은 비교표 `td` 18종만 남는다.
- `data-cf-body` 후보: 세 페이지의 `<main>`.
- `data-cf-template` 후보: 다른 체계·비교 목록 section, CTA, `usageTitle`·`togetherTitle` 라벨, 출처 줄, 체계 이름 라벨과 「더 보기」 링크, 해설 글의 `start_lead`·`start_link` 묶음.

### QA 에게 넘길 값

| 칸 | 쓰는 TC | 값 |
|---|---|---|
| 1 공유 화면 넷의 상자·props·수단·주소 | TC-012·013·017 | 아래 「공유 화면 넷」 표 |
| 2 틀 문구 선택자 | TC-006 | T03 참고용·오락용 안내: 세 페이지 종류 모두 「없음」(안내는 `main` 밖 바닥글에 있다). T06 유형 링크 묶음: 세 페이지 종류 모두 「없음」. T07 다른 체계·비교 목록: 체계·비교는 `main > section:last-of-type`(고유 Key 없음), 해설 글은 「없음」 |
| 3 겹침 앞 기준 수 | 판정 기록 | 한국어 58묶음·38문단, 영어 58묶음·38문단 |
| 4 영어 판 없는 한국어 해설 글 | TC-021 | 「없음」. 두 언어의 slug 10개가 같다(`apps/web/content/guides/articles.ko.ts`·`articles.en.ts`) |

#### 공유 화면 넷

| 화면 | 상자와 props | 수단 | 감쌀 바깥 요소 | 받는 쪽 주소(표지 앞) |
|---|---|---|---|---|
| 뽑기 | `components/omikuji/OmikujiShareBox.tsx`, `url`·`grade`·`copy`. `OmikujiResultActions.tsx:36` 이 그린다 | 공유(없거나 실패하면 복사), 링크 복사 | `div[data-ux-key="ux.omikuji_draw_i3.02.share_box"]` | 한국어 `/omikuji/s/<shareId>`. 영어 없음 |
| 개인 결과 | `components/ShareBar.tsx` 의 `ShareBar`, `path="/result/<id>"` | 공유(없으면 복사), 링크 복사 | `div[data-ux-key=shareUxKey("01","share_box")]` | 한국어 `/result/<id>`, 영어 `/en/result/<id>` |
| 궁합 결과 | `components/ShareBar.tsx` 의 `MatchShareBox`, `state`·`url`·`title`·`note`(연 궁합만) | 카카오(SDK 가 있을 때), 링크 복사, 공유(기기 공유가 있을 때) | `section[data-ux-key="ux.epic_20261104.07.share_box"]`. 이미 `TrackOnFirstView` 가 감싼다 | 한국어 `/match/<id>`, 영어 `/en/match/<id>` |
| 그룹 | `components/fortune-calendar/GroupInviteLink.tsx`, `invitePath`·`label`. 안에서 `LinkActions` 를 쓴다. 동료가 없으면 `GroupPeerList.tsx:32` 가 같은 상자를 그린다 | 공유(없으면 복사), 링크 복사. 카카오 없음 | `div[data-ux-key=shareUxKey("03","invite_box")]` | 한국어 `/ko/group/<id>/join`. 영어 없음 |

경로는 `apps/web/` 아래다. 뽑기 주소에는 `utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3` 이 붙는다. 나머지 셋은 `tagShareUrl` 이 수단별 utm 을 붙인다.

### 가정

- `indexability.ts` 의 시그니처는 ADR-0064 원문이 이 저장소에 없어 `context/TASK-0a.md` 1.2절 꼴로 뒀다.
- 페이지 요소 진입점 셋은 ADR 의 `server/type-pages/` 가 아니라 `apps/web/test-support/page-elements.tsx` 에 뒀다. task 2절의 기본 갈래다.
