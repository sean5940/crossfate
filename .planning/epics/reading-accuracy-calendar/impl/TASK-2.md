<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: reading-accuracy-calendar
task-id: TASK-2
input-docs:
  - .planning/epics/reading-accuracy-calendar/brief.md
  - .planning/epics/reading-accuracy-calendar/tasks/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 앞 에픽 인수 시험을 고친 계산 기준에 맞추기

## 판정 요약

- 만드는 것: 바뀐 계산값 때문에 깨진 앞 에픽 인수 시험의 새 기대값. 다시 뽑은 결과 화면 골든 10개.
- 지금 판정할 것: 공유 그림 기준을 누가 언제 다시 뽑을지.
- 남은 위험: 공유 그림 시험 2건이 새로 실패한 채 남는다. 배포용 빌드와 그 결과물 검사는 돌리지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 공유 그림 기준 `apps/web/test-support/__fixtures__/share-image-baseline.json` 이 옛 판정에 묶여 TC-epic-20261116-i2-007·TC-epic-20261116-i3-005 가 실패한다 | 사람 | 고정 이미지에서 `node apps/web/scripts/dump-share-image-baseline.ts` 를 돌려 커밋한다. 파일은 엔지니어 소유라 이 task 가 고치지 않는다 |
| `release:build` 가 `GA4_MEASUREMENT_ID 가 비었다` 로 멈췄다. `.open-next` 가 없어 `aic-seo-static` 도 못 돌렸다 | 값이 있는 환경 | 값을 둔 셸에서 두 명령을 다시 돌린다 |
| `aic-ui-lint` 가 5건을 낸다. 파일은 `app/globals.css` 와 `lib/design/pastel-tokens.ts` 다 | 리뷰어 | 이 PR 이 건드리지 않은 파일이다. 따로 고칠지 정한다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미충족 · 이 에픽 탓 새 실패 2건(공유 그림 기준)<br>V2 충족 · `expect(` 줄은 지운 것 1, 더한 것 1<br>V3 충족 · 이 에픽 TC 17건 통과<br>V4 미충족 · 빌드 미확인, `aic-ui-lint` 5건<br>V5 충족 · `test/acceptance/` 와 이 문서만 바뀐다 | 해당 없음 · 제품 코드를 고치지 않았다 | 고치기 전 머리에서 아래 표의 시험이 모두 실패했다 | 테스트: `test/acceptance/epic-20261115-i2/regression.test.ts`, `test/acceptance/manse-daily-taekil/manse.test.ts`, `test/acceptance/reading-accuracy-fix/timing.test.ts`, `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`, `test/acceptance/fortune-calendar/golden-non-korean.test.tsx`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`<br>테스트 이름: 바꾸지 않았다<br>케이스 판단: 새 케이스를 더하지 않았다 |

V5 예외: 이 구현 문서는 `test/acceptance/` 밖에 있다. 자기 구현 문서라 함께 둔다.

### 고친 시험

| 시험 | 바꾼 기대값 | 근거 |
|---|---|---|
| TC-epic-20261115-i2-006 | 재생성 커밋 상수 `1d9abb11` → `4adcec02` | ADR-0080 2.8 |
| TC-manse-daily-taekil-001 S11 | 시주 임자 → 갑자 | ADR-0080 2.3. 23시대는 다음 날 일간의 자시 |
| TC-manse-daily-taekil-001 S17 | 시주 무자 → 경자 | 위와 같다 |
| TC-manse-daily-taekil-001 S19 | 시주 경자 → 임자 | 위와 같다 |
| TC-manse-daily-taekil-001 S25 | 시주 신축 → 경자. 보정 시각 01:30 → 00:30 | ADR-0080 2.2·2.3. 1988년 서머타임 |
| TC-manse-daily-taekil-001 S01·S05·S24·S26 | 보정 시각만 한 시간 앞으로. 네 기둥은 그대로. S01 에는 빠져 있던 `dst` 표지를 붙였다 | ADR-0080 2.2·2.3. 서머타임 |
| 만세력 표본 머리 단언(`helpers.ts`) | 서머타임 표본의 보정 시각은 입력보다 한 시간 앞이다 | ADR-0080 2.2·2.3 |
| TC-reading-accuracy-fix-002 | 1,200건 모두 갈래를 끈 계산이 덤프와 같다. 지금 값이 덤프와 달라도 되는 표본은 `audit-0312`·`audit-0408`·`audit-0432` 셋으로 고정했다. 나머지 1,197건은 지금 값도 덤프와 같다 | ADR-0080 2.2·2.3·2.7. 셋은 서머타임 기간 00시대 출생이라 일주가 전날로 간다 |
| TC-fortune-calendar-025 | 결과 골든 1개를 다시 뽑았다 | ADR-0080 2.5·2.8 |
| TC-fortune-calendar-050 | 결과 골든 8개를 다시 뽑았다. 051 도 이 골든을 읽어 함께 통과한다 | ADR-0080 2.5·2.8 |
| TC-seo-geo-aeo-010 | 결과 골든 1개를 다시 뽑았다 | ADR-0080 2.5·2.8 |

골든에서 바뀐 자리를 글자 차이로 확인했다.

- 여덟 로캘과 ko 모두: 화요일 피할 색이 노랑에서 흰색·크림으로 바뀌었다.
- ko 와 en: 세부형이 고른 문장이 바뀌었다. 결과 끝에 계산 기준 안내 구획이 붙었다.
- 궁합·초대 골든은 바뀌지 않았다.

### 전체 비교

| 자리 | 전체 | 통과 | 실패 | skip |
|---|---|---|---|---|
| 시작 커밋 `b1dddedb` (2026-12-22 실행) | 2251 | 2159 | 64 | 28 |
| 머리 (2026-12-23 00시 무렵 실행) | 2268 | 2172 | 68 | 28 |

시작 커밋에서 통과했는데 머리에서 실패한 시험은 4건이다.

| 시험 | 원인 | 이 에픽 탓인가 |
|---|---|---|
| TC-epic-20261116-i2-007 | 공유 그림 기준이 옛 판정이다 | 예. 위 미결 사안 |
| TC-epic-20261116-i3-005 | 위와 같은 기준 파일이다 | 예. 위 미결 사안 |
| TC-ko-omikuji-2026-11-002 | 첫 화면에 `/legal/terms` 링크가 생겼다 | 아니다. 12-23 에 시작 커밋에서 돌려도 같은 단언에서 실패한다 |
| TC-ko-omikuji-2026-11-004 | 영어 첫 화면에 `/en/legal/terms` 링크가 생겼다 | 아니다. 위와 같다 |

### 시작 커밋부터 실패하던 시험 64건

괄호는 같은 번호로 실패한 건수다. 고치지 않았다.

| 묶음 | 실패한 번호 |
|---|---|
| age-limit-off | 001 |
| global-launch | 014, 015, 016(2), 017(2), 045(2) |
| omikuji-draw | 003(2), 004, 007(2) |
| omikuji-draw-i3 | 002(2), 009(4), 010(8), 013 |
| omikuji-draw-i5 | 006(2), 009 |
| omikuji-draw-i6 | 006(2), 008 |
| result-expectation-gap | 001, 035, 036 |
| type-intro-pages-32 | 006 |
| auto-deploy-s6 | 005, 009(2) |
| epic-20261102 | 027(3), 032, 035, 036, 038 |
| epic-20261116 | 004 |
| epic-20261116-i2 | 006 |
| epic-20261116-i3 | 003 |
| epic-20261119 | 012, 015 |
| epic-20261119-i2 | 003, 007 |
| epic-20261119-i3 | 005(2), 007 |
| svg-css-8-280ms | 003, 004, 005, 006 |
| 번호 없는 시험 | 제목이 `env:` 로 시작하는 1건 |

## N. Notes

- 전체 실행은 시험이 띄운 Next 서버가 `apps/web/tsconfig.json` 을 다시 쓴다. 실행 뒤 원래 내용으로 되돌렸다.
- `test/acceptance/reading-accuracy-fix/fixtures/base-dump.json` 은 고치지 않았다.
- 약관 링크로 실패하는 오미쿠지 시험 2건은 날짜를 고정하지 않아 생긴 일로 추정한다. 첫 화면 코드는 읽지 않았다.
