---
doc-type: impl
epic-key: epic-20261102
task-id: TASK-7
created: 2026-11-03
status: done
---

# Impl: TASK-7 한국어·영어 개인정보처리방침 본문 끝에 Google Analytics 항목 한 절과 개정 시행일을 끼우고 보유 기간 문구를 GA4_DATA_RETENTION_MONTHS 상수에서 만든다

## 판정 요약

지금 판정할 것

| 항목 | 기본값으로 간 것 | 근거 |
|---|---|---|
| 개정 시행일 임시값 | `PRIVACY_GA4_EFFECTIVE_DATE = "2026-11-16"`(화면 명세 시안의 예시 날짜). 배포 PR 에서 실제 운영 반영 날짜로 바꾼다 | task 2절 "YYYY-MM-DD 꼴의 임시 날짜를 두고 배포 PR 에서 바꾼다" |
| 문구 파일 자리 | `apps/web/i18n/<locale>/privacyGa4.json` 이 아니라 `apps/web/i18n/privacy-ga4.json`(로케일별 `privacyGa4.*`) | `i18n/<locale>/` 아래 파일은 `scripts/i18n/check-locale.test.mjs` 가 아홉 로케일 모두에 같은 파일과 번역을 요구한다. ko·en 에만 두자 zh-hant 등 일곱 로케일이 「파일 없음」 으로 실패했다. 같은 처지의 `i18n/open-step-checkout.json` 과 같은 꼴로 옮겼다. task V4 의 "문구 파일 이름은 실제 배치를 따른다" 에 해당 |
| ko·en 밖 로케일 | 처리방침 GA4 절은 ko·en 페이지에만 끼운다(`AppLocale` 이 `"ko" \| "en"`) | task 범위가 한국어·영어 처리방침이다. ja·zh 등 다른 로케일 처리방침에 같은 절이 필요한지는 사람 판단 |
| TC-039 의 en 철회 문구 단언 | 시험이 자기 문구 상수와 모순이라 구현으로 맞출 수 없다. 시험 수정을 요청한다 | 6절 결정 기록 |

미결 사안

| 항목 | 상태 |
|---|---|
| TC-epic-20261102-039 en 「쿠키 설정 이름」 단언(대소문자) | QA 시험 수정 대기 |

UX 요지(brief 5.6) 대조: 절 제목 → 개정 시행일 → 소제목 다섯과 문단, 국외 이전 `dl`·`dd` 넷, 거부와 철회 방법 아래 「쿠키 설정 열기」 단추. Key 14개를 표 그대로 달았다. 명세의 "화면 위쪽에 절 제목" 은 배너 링크(`#google-analytics`)로 도착했을 때의 모습이고 절 자체는 ADR-0024 2.5 대로 본문 끝(마지막 번호 절 뒤)에 있다. 약관 페이지에는 고정 머리가 없어 `scroll-margin-top` 은 16px(`scroll-mt-4`)만 둔다.

## 1. 가정·전제

- 처리방침 본문 파일은 `apps/web/app/[locale]/legal/[slug]/page.tsx` 다(TASK-0a 대응표 행 12). 절 번호는 코드가 `{i + 1}.` 로 붙이고 시행일 줄은 제목 아래에 있으며 부칙 줄은 없다. 그래서 `sections.map` 바로 뒤에 `slug === PRIVACY_SLUG` 일 때만 끼우고 `sectionNumber` 는 `doc.sections.length + 1` 이다.
- `privacy-page-element.ts` 는 TASK-0a 가 운영 route 를 그대로 부르도록 이미 만들어 두어 고치지 않았다.
- `CookieSettingsButton` 은 `ConsentProvider` 가 없어도 기본 컨텍스트로 그려진다(통합 시험의 서버 렌더가 제공자 없이 돈다).

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/lib/analytics/settings.ts` | `PRIVACY_GA4_EFFECTIVE_DATE` 임시값 |
| `apps/web/i18n/privacy-ga4.json` | 신규. ko·en 문구(화면 명세 3절 글자 그대로, 보유 기간 개월 수 자리는 `{months}`) |
| `apps/web/components/legal/PrivacyGa4Section.tsx` | 스텁 몸체 채움: 절 렌더, `getPrivacyGa4Messages`·`formatEffectiveDate`·`formatRetention` |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | import 두 줄과 끼우는 줄 하나 |

## 3. Commit 로드맵

| batch | 내용 | 파일 | 검증 |
|---|---|---|---|
| 1 | 처리방침 GA4 절과 문구, 시행일 임시값 | 위 2절 네 파일 | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261102` 와 인수 시험 TC-035·039·040 |

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | `integration_test/acceptance/epic-20261102/privacy-page.test.ts`(TC-039) |
| V2 | `test/acceptance/epic-20261102/golden-changed.test.tsx`(TC-040) |
| V3 | `test/acceptance/epic-20261102/consent-withdraw.test.tsx`(TC-035) |
| V4 | 게이트 래퍼, 본문 파일 diff, 문구 파일의 `14` 검색 |
| V5 | `test/acceptance integration_test/acceptance` 전체 |

## 5. 리스크·트레이드오프

- 법정 고지 문서다. 문구는 화면 명세 3절을 글자 그대로 옮겼고 새로 쓰지 않았다.
- 시행일 임시값이 그대로 운영에 나가면 실제 반영일과 다른 날짜가 보인다. 배포 체크리스트(TASK-8)가 배포 전 항목으로 막는다.
- `formatEffectiveDate` 는 `Intl` 대신 달 이름을 직접 둔다. 서버와 브라우저가 같은 글을 내게 하려는 것이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 미충족(시험 결함) · integration TC-039 2개 중 1개 실패: en `06.withdrawal_text` 가 `Cookie settings`·`Open cookie settings` 를 대소문자 그대로 담지 않음. 나머지 단언(Key 14개·h2 id·tabindex·시행일·항목 순서·h3·dl/dd·문구 글자 그대로·ko≠en)은 통과<br>V2 충족 · golden TC-040 ko·en 2개 통과<br>V3 충족 · widget TC-035 2개 통과(consent-withdraw 6개 모두 통과)<br>V4 충족 · static `gate_verify.sh --base origin/epic/epic-20261102` GATE_VERIFY_RESULT=green checks=5. 본문 파일 diff 는 import 두 줄과 끼우는 줄 하나. `apps/web/i18n/privacy-ga4.json` 의 `14` 검색 0건<br>V5 충족 · `vitest run test/acceptance integration_test/acceptance` 실패 2건 = TC-039(위, base 에서도 스텁이라 실패) + TC-seo-geo-aeo-010(개인 결과·궁합·초대 페이지 HTML 스냅샷. 이 diff 의 모듈은 약관 페이지만 import 해 그 페이지에 닿지 않는다 — base 에서 이미 실패하던 것으로 판정)<br>화면: `web_shot.py` ko `/legal/privacy` 375·1280·375 다크 통과(넘침 0, 콘솔 0). en `/en/legal/privacy` 는 로컬 개발 서버에 영어가 꺼져 있어 404(이 변경과 무관, en 은 TC-039·040 렌더로 확인). `ui_lint.py` 의 이 diff 지적 1건은 `<YYYY>` 날짜 틀 자리를 대문자 라벨로 본 오탐 | skip: worktree 라 graphify MCP 가 막혀 있음. 바꾼 공개 함수 시그니처는 스텁과 같고 새 호출처는 약관 페이지 하나 | 해당 없음: 인수 시험 TC-039·040 이 스텁 상태에서 빨강이었고 이 batch 로 초록이 되어 red→green 을 이미 거쳤다 | 테스트: 없음(테스트 파일은 task 비목표). 인수 시험 TC-035·039·040 으로 확인. 주석 문체: 직역·의인화·자리 0건 |
| 결정 기록 (2026-11-03) | V1 충족 · 아래 시험 수정 요청에 결정이 났다. 구현은 화면 명세 원문(소문자 「cookie settings」)을 그대로 두고, 시험이 쿠키 설정 이름을 대소문자 없이 찾게 고친다(테스트 계획은 이름이 문장에 나오는지만 정한다). 시험 수정은 엔지니어 쓰기 범위 밖이라 에픽 브랜치에 별도 PR #349 로 머지했고 이 브랜치에 에픽 브랜치를 합쳤다. 합친 head 에서 `corepack pnpm exec vitest run integration_test/acceptance/epic-20261102/privacy-page.test.ts` 2건 통과 | 해당 없음 | 해당 없음 | 테스트: 이 브랜치에서 바뀐 시험 없음 |

결정 기록(QA 시험 수정 요청): `integration_test/acceptance/epic-20261102/privacy-page.test.ts` 127행은 en `06.withdrawal_text` 가 `PRIVACY_GA4_COPY.en.withdrawal`(화면 명세 3절 원문 「… choose “Don't allow” in cookie settings to stop …」)과 글자 그대로 같기를 요구한다. 128~131행은 같은 글이 `getConsentMessages("en").cookieSettings`(「Cookie settings」, 화면 명세 6절 원문) 나 `cookieSettingsLink`(「Open cookie settings」)를 대소문자 그대로 담기를 요구한다. 원문 철회 문구는 소문자 「cookie settings」 라 두 단언을 함께 만족하는 구현이 없다. 테스트 계획 원문(`context/TASK-0d.md` TC-039 관측 결과 「`06.withdrawal_text` 텍스트가 그 로캘 쿠키 설정 이름을 담고」)의 뜻은 쿠키 설정 이름이 문장에 나오는지이고 대소문자는 정하지 않았다. 탐침: 129행 첫 비교를 양쪽 `toLowerCase()` 로 바꾸자 TC-039 2개 모두 통과했고 탐침은 되돌렸다.

## N. Notes

- 시행일 값 바꿈은 배포 PR 몫이다(TASK-8 체크리스트).
