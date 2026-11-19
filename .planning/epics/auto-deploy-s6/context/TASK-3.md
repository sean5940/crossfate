# TASK-3 설계 사본

워커가 읽는 ADR-0043 사본과 TC 원문이다. 시그니처 전문은 `context/TASK-0a.md` 3절이다. Cloudflare 연동 절차는 `~/.ai-config/references/infra/cloudflare-workers.md` 와 `~/.ai-config/references/infra/integrations.md` 3절 「Cloudflare Workers + OpenNext」 를 읽는다(원격 명령 순서·함정).

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0043-source-release-runner.md | d18d40c1d3f1a3fc9a134338c7ac3b249a002d37 |
| epics/auto-deploy-s6/test-plan.md | 3950a7b6b911235633ea15d55e287fc483b6a254 |

## 1. ADR-0043 2.4 미리보기 Worker(원문)

> - 미리보기 판은 운영 Worker 의 버전 미리보기가 아니라 따로 둔 미리보기 Worker 다. `apps/web/wrangler.jsonc` 에 `env.preview` 를 둔다: 이름은 운영 Worker 이름에 `-preview` 를 붙이고, D1 묶음은 운영과 같은 binding 이름으로 미리보기 D1 을 가리키며, `workers_dev` 주소만 쓰고 `routes`·`triggers` 를 두지 않는다. 운영 트래픽과 운영 D1 에 닿지 않는다.
> - 까닭: 미리보기 스모크는 운영 D1 이관보다 먼저 돈다. 운영 D1 을 읽는 미리보기 판은 새 표·새 열을 쓰는 코드가 이관 전 구조에서 깨져 이관이 든 병합마다 스모크가 실패한다. 미리보기 D1 에는 3단계가 미적용 이관을 먼저 적용하므로 새 코드가 새 구조 위에서 돈다.

S4a 주: 기존 `env.dev`(`wrangler.jsonc` 57~74행, `crossfate-dev-db`, `routes` 비움)와 같은 꼴로 `env.preview` 를 더한다. `database_id` 는 운영자가 미리보기 D1 을 만든 뒤에야 알 수 있다(2.11 준비 2, 5절). 워커는 값을 지어내지 않는다. 모르면 자리 표시 문자열(`"REPLACE_WITH_PREVIEW_D1_ID"` 와 같은 명백한 값)로 두고 PR 본문과 `impl/TASK-3.md` 에 「운영자가 채운다」 를 적는다. 시험은 이 칸을 보지 않는다. 운영 설정 칸(`d1_databases`·`routes`·`triggers` 등)은 바꾸지 않는다.

## 2. ADR-0043 2.5·2.6 에서 wrangler 가 하는 일(원문 발췌)

> - 미적용 이관: `listPendingMigrations(stage)` 가 병합 커밋의 `apps/web/migrations/` 가운데 그 단계 D1 에 적용되지 않은 파일 이름을 번호 순으로 준다.
> - `recordRewindPoint()` 가 운영 D1 의 Time Travel 북마크를 읽는다(AGENTS.md 의 `wrangler d1 time-travel info` 단계가 그것이다).
> - `applyMigrations(stage)` 는 미적용 이관을 번호 순으로 적용한다(`wrangler d1 migrations apply <D1 이름> --remote`). 실패하면 거기서 멈추고 `ok false` 를 낸다. 물음 없이 돌도록 `CI=true` 로 부른다.
> - 운영 반영: `promote(commit)` 은 2단계 산출물을 운영 Worker 에 올리고 버전에 병합 커밋 sha 를 꼬리표로 단다. **다시 빌드하지 않는다**(`cf:deploy` 는 `opennextjs-cloudflare build` 를 다시 돌리므로 빌드 없는 `opennextjs-cloudflare deploy` 를 쓴다).
> - `activeDeployment()` 는 운영 활성 배포의 버전 id 와 꼬리표 커밋을, `activate(versionId)` 는 그 버전을 운영 활성으로 되돌린다(코드만). wrangler 는 저장소 lockfile 이 고정한 판을 쓴다(`corepack pnpm exec wrangler`).
> - 이 target 은 되감기 메서드를 갖지 않는다.

## 3. ADR-0043 2.9 빌드·환경·GA4(원문)

> - `release:build` 는 의존 없는 진입 스크립트가 `corepack pnpm install --frozen-lockfile --prefer-offline` 뒤 `cf:build` 를 돈다. S6 가 넘기는 `SDLC_SITE_URL` 을 앱이 읽는 사이트 주소 변수(ADR-0009 `getSiteOrigin`)가 비어 있을 때 그 값으로 넣고, 측정 ID 는 `GA4_MEASUREMENT_ID`(release.json `analytics.measurement_env`) 이름 그대로 받는다. 값을 코드나 문서에 적지 않는다.
> - 운영 빌드가 읽는 비밀 아닌 빌드 값은 저장소에 커밋된 파일에 있어야 한다. S6 의 빌드 환경은 허용 목록 변수만 옮기므로 운영자 터미널에만 있던 값은 빈 값이 된다. `REQUIRED_BUILD_ENV` 에 든 이름이 빌드 직전에 비어 있으면 실패 단계 「빌드」 로 끝낸다.
> - GA4: 이 에픽은 GA4 이벤트·동의 배너·`trackEvent`(ADR-0024)를 바꾸지 않고 GA4 를 새로 부르지 않는다.
> - 이 에픽은 새 이관이 없고 공개 응답 타입을 바꾸지 않는다.

## 4. ADR-0043 2.11 배포(원문 발췌)와 S4a 주

> - 첫 자동 배포 전 준비(한 번, 운영자나 대화 세션. 워커는 원격 자격이 없다): (1) 무인 세션이 쓰는 Cloudflare API 토큰에 Workers 쓰기와 D1 쓰기 권한이 있고 계정 id 가 등록부 자리에 있다. (2) 미리보기 D1 을 만들고 `wrangler.jsonc` `env.preview` 의 D1 id, `release.config.json` 의 `previewOrigin` 과 D1 이름을 채운 PR 을 머지한다. (3) 미리보기 Worker 에 운영 Worker 와 같은 이름의 시크릿을 시험 값으로 넣는다. (4) 운영 D1 의 Time Travel 창을 적는다.
> - 배포 체크리스트는 Source `.planning/epics/auto-deploy-s6/deploy-checklist.md` 다(ADR-0020·0038 과 같은 꼴: 상태·확인 시각·근거).
> - 롤백: 자동 배포 자체를 끄려면 release.json `target` 을 `none` 으로 돌린다. 한 배포의 코드는 `wrangler rollback` 으로 앞 버전에 돌린다. 운영 D1 은 배포 리포트의 북마크 값으로 사람이 되감을 수 있다.

S4a 주: 준비 (1)~(4) 는 원격 자격이 필요해 이 task 가 하지 못한다. 이 task 는 체크리스트 파일 `deploy-checklist.md` 를 만든다(앞 에픽 `.planning/epics/e2-e3-54-23/deploy-checklist.md` 꼴을 따른다. 준비 네 줄과 첫 자동 배포 확인 줄은 `미확인` 으로 둔다). 값(미리보기 D1 id·미리보기 주소)이 비어 있는 동안 S6 첫 실행은 미리보기 단계에서 멈춘다. 그것이 안전한 쪽이다.

## 5. TC 원문(테스트 계획 2절)

### TC-auto-deploy-s6-013 결제 화면에 구매 버튼이 지금처럼 그려지고 참고 지표가 읽는 GA4 이벤트 둘이 앞 에픽 정의 그대로 나간다
verifies: AC-auto-deploy-s6-005; oracle: widget; observes: EVT-auto-deploy-s6-03, EVT-auto-deploy-s6-04; baseline: green

- 전제: criteria.json 의 MET-auto-deploy-s6-03 이 읽는 `checkout_view`·`purchase_button_click` 과 미리보기 스모크가 찾는 구매 버튼이 이 증분 뒤에도 그대로인지 보는 회귀다. 이 에픽은 결제 화면과 GA4 이벤트를 바꾸지 않아 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). 결제 화면은 omikuji-draw-i3 테스트 계획 TC-omikuji-draw-i3-013 과 같은 진입점(epic-20261102 테스트 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)을 쓴다. `CHECKOUT_PURCHASE_BUTTON_KEY` 는 TASK-0a 가 채운 값이다.
- 동작: 결제 화면을 렌더한 뒤 `ux.open_to_unlock.04.consent_checkbox` 를 체크하고 `ux.open_to_unlock.04.pay_button` 을 누른다.
- 관측 결과: 렌더 뒤 `data-ux-key` 가 `CHECKOUT_PURCHASE_BUTTON_KEY` 인 요소가 정확히 하나 보인다(스모크 드라이버가 찾는 키가 실제 결제 화면에 있다). `checkout_view` 가 정확히 1건이고 사용자 정의 매개변수가 `{ product: 'luck-deep' }` 다(EVT-auto-deploy-s6-03). 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다(EVT-auto-deploy-s6-04). 두 이벤트 이름·매개변수 어디에도 `release`·`migration` 문자열이 없다(배포 기록은 GA4 로 가지 않는다).

### TC-auto-deploy-s6-014 첫 자동 배포 뒤 배포 리포트에 시각 셋과 승인 0 이 적히고 운영 활성 배포가 그 병합 커밋의 판이다
verifies: AC-auto-deploy-s6-001; oracle: device_manual; phase: post_deploy; web-path: /

- 전제: 이 에픽 root 가 main 에 병합돼 S6 의 첫 자동 배포 차례가 운영 반영까지 끝났다(ADR-0043 2.11). 차례가 중간에 멈췄거나 스스로 되돌렸으면 그 뒤 운영 반영까지 끝난 첫 차례에서 본다.
- 동작: Product `epics/auto-deploy-s6/release-report.md` 를 읽는다. Cloudflare 배포 목록에서 운영 Worker 의 활성 배포를 본다. 운영 주소 `/` 를 연다.
- 관측 결과: 리포트에 병합 커밋 시각·미리보기 스모크 통과 시각·운영 반영 끝 시각이 이 순서의 시각으로 적혀 있고 사람 승인 기록 수가 0 이다. 운영 활성 배포가 그 병합 커밋으로 만든 판이고 그 병합과 운영 반영 사이에 손으로 올린 운영 배포가 없다. 그 차례에 미적용 이관이 있었으면 북마크 값·적용한 이관 이름·이관 적용 시각이 적혀 있고 이관 적용 시각이 운영 반영 끝 시각보다 앞이다. `/` 가 5xx 없이 열리고 「교차운세」 가 보인다. 리포트와 S6 출력 어디에도 API 토큰 값이 없다.
