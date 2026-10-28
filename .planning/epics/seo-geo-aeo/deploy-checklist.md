<!-- 이 워커는 ADR-0011 2절 원문을 읽지 못했다. 단계 이름과 순서는 TASK-8 1절 문구에서 가져왔고 롤백 절차는 명령 수준으로만 적었다. 서명할 TC 배정은 TC 이름을 못 읽은 채 단계 성격으로 짚은 추정이다. 원문과 다르면 이 문서를 고친다. -->

# seo-geo-aeo 배포 체크리스트

운영자가 위에서 아래로 따라가며 기록 표를 채운다. 기록 표는 `ops-log.md`(배포 / 검색 도구 / 앞단 설정 / 크롤러 확인 / robots 대조 / 미리보기 / 영어 확인)와 `metrics.md`(주별 값 / 주 평균 / AI 인용 / 이어짐 / 판정 / 영어 유입 / 영어 판정)에 있다.

## 1. 쓰는 법

- 운영 배포(`cf:deploy`)와 운영 D1 반영(`d1:remote`)은 사용자 승인을 받은 뒤에 한다(`AGENTS.md` 「배포」). 이 에픽의 배포는 D1 이관이 없지만 승인 규칙은 같다.
- `corepack pnpm` 명령은 `apps/web` 에서 실행한다. `node apps/web/scripts/ops/...` 명령은 저장소 뿌리에서 실행한다.
- 날짜는 KST `YYYY-MM-DD` 로 적는다. 배포 `finished_at` 은 `2026-11-02T15:00:00+09:00` 꼴이다.
- 접근 토큰과 소유 확인 값과 비밀 값과 운영자 이름은 이 문서와 기록 표에 적지 않는다.
- 매 단계 끝에 `seo-records-check` 를 돌려 기록 꼴을 확인한다. 문제가 나오면 다음 단계로 가지 않는다.
- 단계와 `--stage` 대응: 0~6 끝은 `baseline`, 7 에서 배포 뒤 네 주 값을 다 적은 뒤는 `deployed`, 판정까지 적은 뒤는 `judged` 다. `deployed` 는 배포 뒤 9~12주째 값과 영어 유입 네 주까지 요구하므로 배포 B 직후(4~6)에 돌리면 아직 없는 기록 때문에 늘 실패한다. 그래서 4~6 끝에도 `baseline` 을 돌리고, 그 단계에서 적은 사이트맵 제출 칸은 7 의 `deployed` 가 본다.
- 서명할 TC 는 device_manual 이다(019 / 046 / 047 / 048 / 058). 단계 배정은 추정이라 각 단계 칸에 `추정` 이라고 적었다.

## 2. 환경값

빌드 때 코드에 박히는 값이다. `.env*` 파일은 Worker 번들에 들어가므로 비밀을 두지 않는다. 언어와 색인 값은 빌드하는 셸에서 준다(`apps/web/.env.example` 의 `ENABLED_LOCALES` 설명과 같다).

| 이름 | 배포 A | 배포 B |
|---|---|---|
| `SEO_GEO_AEO_INDEXING` | 없음(표지 끔) | 켬 값(`server/seo/release.ts` 의 `isIndexingReleased` 가 읽는 값. 이 문서를 쓸 때 아직 정해지지 않아 그 함수가 채워지면 적는다) |
| `ENABLED_LOCALES` | `ko`(영어 끔) | `ko,en` |
| `GOOGLE_SITE_VERIFICATION` | 구글 서치콘솔이 준 소유 확인 값 | 같은 값 |
| `NAVER_SITE_VERIFICATION` | 네이버 서치어드바이저가 준 소유 확인 값 | 같은 값 |
| `NEXT_PUBLIC_SITE_URL` | `https://crossfate.app` | 같은 값 |

- **두 값(`SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`) 가운데 하나만 넣은 빌드는 내지 않는다.** A 는 둘 다 끄고 B 는 둘 다 켠다.
- 소유 확인 값은 도구 화면에서 받은 그대로 셸에 넣는다. 이 문서에는 적지 않는다.
- `NEXT_PUBLIC_SITE_URL` 은 `apps/web/.env.production` 이 정한다. 바꾸면 다시 배포한다.

## 3. 배포 순서

### 0. 준비

- 명령: `corepack pnpm test` / `corepack pnpm typecheck` / `corepack pnpm --filter @crossfate/web lint`
- 할 일: 배포할 커밋을 정한다. 조사 기록 `query-research.md` 20행이 채워졌는지 본다. 구글 서치콘솔과 네이버 서치어드바이저에 사이트를 등록해 소유 확인 값을 받는다.
- 기록할 표: `query-research.md` (운영자가 쓴다. 이 task 가 고치지 않는다)
- 서명할 TC: 없음
- 단계 끝: 기록이 아직 비어 있어 다른 파일의 문제가 나오는 것이 정상이다. 조사 기록 쪽 줄만 없으면 된다. `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`

### 1. 배포 A (소유 확인 메타만, 표지 끔, 영어 끔)

- 명령: 2절 배포 A 환경값을 셸에 주고 `cd apps/web && corepack pnpm cf:deploy`
- 기록할 표: `ops-log.md` 「배포」 (name `A`, indexing `off`, locales `ko`)
- 서명할 TC: 없음
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`

### 2. 소유 확인

- 명령: 없음. 구글 서치콘솔과 네이버 서치어드바이저 화면에서 소유 확인을 실행한다.
- 기록할 표: `ops-log.md` 「검색 도구」 (두 도구 각 한 행, verification `확인됨`, verified_on 은 배포 A 날짜 이상)
- 서명할 TC: 019 (추정: 소유 확인 단계)
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`

### 3. 기준값 4주

- 명령: 없음. 도구 화면에서 읽어 적는다. 기준 첫 주는 두 도구 소유 확인이 모두 끝난 날 뒤 첫 월요일이다.
- 할 일: 4주 동안 주마다 지표 여섯 쌍의 값을 적는다. 질문 20개를 엔진 2개(chatgpt / perplexity)에 물은 AI 인용 기록도 적는다.
- 기록할 표: `metrics.md` 「주별 값」 「주 평균」 「AI 인용」 (phase `baseline`)
- 서명할 TC: 없음
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`

### 4. 배포 B (표지 켬, 영어 켬)

- 조건: 기준 넷째 주 다음 월요일 이후여야 한다.
- 명령: 2절 배포 B 환경값을 셸에 주고 `cd apps/web && corepack pnpm cf:deploy`
- 기록할 표: `ops-log.md` 「배포」 (name `B`, indexing `on`, locales `ko,en`)
- 서명할 TC: 048 (추정: 표지와 영어가 켜지는 배포)
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline` (배포 B 가 기준 넷째 주 다음 월요일 이후인지 여기서 본다)

### 5. 영어 운영 확인

- 명령 1 (결과 경로 없이): `node apps/web/scripts/ops/seo-english-smoke.ts --origin https://crossfate.app`
- 명령 2: 브라우저에서 영어로 시험 결과를 하나 만든다. 그 공개 경로를 넣어 `node apps/web/scripts/ops/seo-english-smoke.ts --origin https://crossfate.app --result-path <그 경로>` 를 돌린다.
- 명령 3: 시험 결과를 지운다. 결과 지우기에는 `OWNER_SECRET` 이 필요하다. 지우면 그 결과를 쓴 궁합도 함께 지워진다.
- 기록할 표: `ops-log.md` 「영어 확인」 (check 는 `page` / `paid_entry` / `result_flow`. 스크립트 줄은 by `script`, 브라우저로 본 것은 `browser`)
- 서명할 TC: 046 (추정: 영어 운영 확인)
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`

### 6. 사이트맵 제출 / 앞단 설정 확인 / 크롤러 확인

- 명령 1: 두 도구에 `https://crossfate.app/sitemap.xml` 을 제출한다.
- 명령 2: `node apps/web/scripts/ops/seo-crawler-check.ts --origin https://crossfate.app --compare-origin <cf:preview 주소>`
- 할 일: 앞단(Cloudflare) 설정을 화면에서 확인해 적는다.
- 기록할 표: `ops-log.md` 「검색 도구」 (sitemap_url / sitemap_status / submitted_on. 제출일은 배포 B 날짜 이상) 「앞단 설정」 「크롤러 확인」 「robots 대조」 「미리보기」
- 서명할 TC: 047 (추정: 사이트맵 / 앞단 / 크롤러 확인)
- 단계 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`. 검사기는 앞단 설정 / 크롤러 확인 / robots 대조 / 미리보기 / 영어 확인 표의 값을 검사하지 않는다. 이 표들은 사람이 도구 화면·스크립트 출력과 대조한다.

### 7. 배포 뒤 9~12주째 측정과 판정

- 명령: 없음. 도구 화면에서 읽어 적는다. 배포 뒤 첫 주는 색인을 켠 배포 날짜가 속한 주에서 63일 뒤 월요일이다.
- 할 일: 네 주의 값과 AI 인용을 적는다. 이어짐(해설 글 방문 / 생년월일 입력 / 결과)과 영어 유입도 적은 뒤 판정한다. 배포 뒤 평균이 기준 평균과 같으면 `성공 아님` 이다.
- 기록할 표: `metrics.md` 「주별 값」 「주 평균」 「AI 인용」 (phase `after`) 「이어짐」 「판정」 「영어 유입」 「영어 판정」
- 서명할 TC: 058 (추정: 판정 단계)
- 네 주 값과 이어짐·영어 유입을 다 적은 뒤: `node apps/web/scripts/ops/seo-records-check.ts --stage deployed`
- 판정과 영어 판정까지 적은 뒤: `node apps/web/scripts/ops/seo-records-check.ts --stage judged`

## 4. 롤백

- 배포를 되돌릴 때는 직전 판의 커밋을 체크아웃한다. 그 판의 환경값(배포 A 값: `SEO_GEO_AEO_INDEXING` 없음과 `ENABLED_LOCALES=ko`)으로 `cd apps/web && corepack pnpm cf:deploy` 를 다시 돌린다. 운영 배포는 사용자 승인 뒤에 한다.
- 두 값 가운데 하나만 바꾼 판을 중간 상태로 두지 않는다. 되돌릴 때도 둘을 함께 끈다.
- 기록할 표: `ops-log.md` 「배포」 에 되돌린 배포를 새 행으로 더한다(name `indexing_off` 또는 `locales_change`). 지난 행은 고치지 않는다.
- 서명할 TC: 없음
- 끝: `node apps/web/scripts/ops/seo-records-check.ts --stage baseline`
