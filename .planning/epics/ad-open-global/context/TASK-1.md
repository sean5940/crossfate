# TASK-1 설계 사본

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1(서버: 이관·D1/파일 저장소·SSV 서명 확인·SSV 처리기)이 따르는 ADR-0037 절과 TC 원문을 옮긴 사본이다. 6절 시그니처 전문과 메모리 저장소가 따르는 판정은 `context/TASK-0a.md` 2.3·3절이다. 인용은 원문 그대로이고 S4a 주는 따로 적는다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0037-ad-unlock-ssv.md | e64690db8596e31365e18d765706c0a65572bf3e |
| epics/ad-open-global/test-plan.md | 6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599 |

## 1. ADR-0037 2.3 광고 열기 기록(표와 확정 batch)

원본: `decisions/adr/0037-ad-unlock-ssv.md` 2.3

> - 이관(되돌릴 수 있는 표 추가만): `apps/web/migrations/<다음 번호>_ad_unlock.sql`. 번호는 머지 때 마지막 번호 다음이다(ADR-0020).
>
>   ```sql
>   create table ad_unlock_requests (
>     request_id text primary key,              -- 32자 hex. GPT 슬롯의 SSV custom_data
>     browser_token text not null,
>     product text not null check (product in ('luck-deep','match-deep')),
>     subject_id text not null,
>     locale text not null check (locale in ('ko','en')),
>     created_at text not null,                 -- UTC 'Z' ISO
>     granted_at text,
>     grant_id text unique,                     -- SSV 처리 한 번마다 새 UUID. batch 안 뒤 문장의 조건
>     transaction_id text unique                -- SSV transaction_id. 같은 콜백 재전송 막기
>   );
>   create index ad_unlock_requests_created_idx on ad_unlock_requests (created_at);
>   create table ad_unlocks (
>     browser_token text not null,
>     product text not null check (product in ('luck-deep','match-deep')),
>     subject_id text not null,
>     unlocked_at text not null,
>     expires_at text not null,                 -- unlocked_at + 30일
>     primary key (browser_token, product, subject_id)
>   );
>   create index ad_unlocks_expires_idx on ad_unlocks (expires_at);
>   create table ad_reward_counts (
>     kst_day text not null,                    -- 'YYYY-MM-DD'
>     product text not null check (product in ('luck-deep','match-deep')),
>     locale text not null check (locale in ('ko','en')),
>     reward_count integer not null check (reward_count >= 0),
>     primary key (kst_day, product, locale)
>   );
>   ```
>
>   `ad_reward_counts` 의 칸은 날짜·`product`·`locale`·건수 넷뿐이다(AC-ad-open-global-008). 칸 목록을 상수 `AD_REWARD_COUNT_COLUMNS` 로 둔다.
> - SSV 확정(`AdUnlockStore.grant`)은 D1 `batch` 한 번(한 트랜잭션)이다. `grantId` 는 처리마다 새 `crypto.randomUUID()` 다.
>   1. `update or ignore ad_unlock_requests set granted_at = ?1, grant_id = ?2, transaction_id = ?3 where request_id = ?4 and granted_at is null and julianday(created_at) >= julianday(?5)` — `?5` 는 `now − AD_REQUEST_GRANT_WINDOW_MINUTES`(60분). 이미 확정된 요청, 창이 지난 요청, 다른 요청에 쓰인 `transaction_id` 는 바뀌지 않는다.
>   2. `insert into ad_unlocks (browser_token, product, subject_id, unlocked_at, expires_at) select browser_token, product, subject_id, ?1, ?6 from ad_unlock_requests where grant_id = ?2 on conflict (browser_token, product, subject_id) do update set unlocked_at = excluded.unlocked_at, expires_at = excluded.expires_at` — `?6` 은 `now + 30일`.
>   3. `insert into ad_reward_counts (kst_day, product, locale, reward_count) select ?7, product, locale, 1 from ad_unlock_requests where grant_id = ?2 on conflict (kst_day, product, locale) do update set reward_count = reward_count + 1` — `?7` 은 `kstDateKey(now)`.
>   4. batch 뒤 `select granted_at, grant_id, created_at from ad_unlock_requests where request_id = ?4` 로 결과를 가른다: `grant_id` 가 이번 값이면 `granted`, 행이 있고 이미 확정이면 `duplicate`, 행이 있고 창이 지났으면 `expired_request`, 행이 없으면 `unknown_request`. 1이 `transaction_id` 유일 제약으로 무시됐으면(같은 콜백이 다른 요청 ID 로 다시 옴) `duplicate` 다.
>   2·3 은 1이 이번 `grant_id` 를 쓴 행에서만 고르므로 재전송·위조·늦은 콜백이 열기 기록과 건수를 늘릴 길이 없다. 고정 시계 시험에서도 `grant_id` 가 처리마다 달라 같은 콜백 두 번이 두 번 세지 않는다. 두 INSERT…SELECT 에 WHERE 가 있어 SQLite upsert 구문 모호성에 걸리지 않는다(ADR-0035 2.3).
> - 보관(PRD N절): 요청 행은 만든 뒤 24시간(`AD_REQUEST_RETENTION_HOURS`), 열기 행은 만료 즉시, 건수 행은 240일(`AD_REWARD_COUNT_RETENTION_DAYS`)이다. 240일은 판정 상한 112일과 한 번 연장(같은 길이)을 덮고 남는다. 건수 행은 개인을 알아볼 칸이 없다. 지우기는 새 요청을 만들 때(요청 행)와 SSV 확정 때(열기·건수 행) 같은 요청 안에서 한 번씩 부르고, 실패해도 응답은 그대로이며 서버 로그 한 줄만 남긴다.
> - 구현은 포트 셋이다: `createD1AdUnlockStore(db)`(SQL 은 여기에만), `createFileAdUnlockStore(dir)`(로컬 파일 저장소, 판정·쓰기 사이에 `await` 없음), 실패 주입이 되는 `createMemoryAdUnlockStore`. `getAdUnlockStore()` 가 `store()` 가 고른 구현 위에 얹는다. 기존 `Store`·`PurchaseStore` 인터페이스는 바꾸지 않는다.

S4a 주: 다음 이관 번호는 `0011` 이다(`apps/web/migrations/0010_omikuji_draws.sql` 이 마지막). 파일 저장소는 omikuji-draw 선례처럼 따로 된 파일(예: `ad-unlocks.json`)에 쓴다. 디렉터리와 `store()` 가 구현을 고르는 꼴은 TASK-0a 기록 (차)를 따른다.

## 2. ADR-0037 2.5 SSV 처리기와 키 출처

원본: 같은 파일 2.5

> - `GET /api/ad-unlock/ssv`(`handleSsvCallback`): Google 서버가 부른다.
>   1. 원래 쿼리 문자열에서 `&signature=` 앞까지를 서명 대상으로, `signature`(웹 안전 base64 DER ECDSA)와 `key_id` 를 떼어 읽는다(`parseSsvQuery`). 꼴이 틀리면 400 `invalid_input`.
>   2. `SsvKeySource` 의 공개 키(P-256 SPKI) 가운데 `key_id` 가 맞는 키로 WebCrypto `ECDSA`·`SHA-256` 검증을 한다(DER → IEEE P1363 변환 `derToP1363`). 키가 없으면 키 목록을 한 번 새로 받아 다시 찾는다. 서명이 틀리면 403 `bad_signature` 이고 저장소를 부르지 않는다.
>   3. `custom_data` 가 요청 ID 꼴(32자 hex)이 아니거나 `transaction_id` 가 없으면 200 `{ status: 'ignored' }`(서명은 맞으므로 Google 이 다시 보내지 않게 200).
>   4. `grant` 결과가 `granted` 면 200 `{ status: 'granted' }` 이고 만료 열기 행·240일 지난 건수 행을 지운다. `duplicate`·`expired_request`·`unknown_request` 면 200 `{ status: 'ignored' }`. 저장소가 throw 하면 500 `store_failed`(Google 의 재시도에 맡긴다. 같은 콜백이 다시 와도 2.3 규칙으로 한 번만 센다).
> - 키 출처 `createFetchSsvKeySource()` 는 `SSV_VERIFIER_KEYS_URL`(`https://www.gstatic.com/admob/reward/verifier-keys.json`, AdMob·Ad Manager SSV 키 목록. 웹 보상형이 같은 목록을 쓰는지는 TASK-0a 가 확인한다)을 받아 모듈 메모리에 24시간 둔다. 모르는 `key_id` 가 오면 60초에 한 번까지 새로 받는다. 키 값을 코드·환경값에 적지 않는다(공개 키라 비밀도 아니다). 시험은 `createTestSsvSigner()` 의 시험 키 쌍과 그 키 출처를 넘긴다(AC-ad-open-global-003 「시험 키로 서명한」).
> - SSV 주소 `https://crossfate.app/api/ad-unlock/ssv` 를 광고 단위에 등록하는 일은 운영자 몫이고 다음 증분의 운영 점검이다(PRD 6절).

S4a 주: 시험 대역 `createTestSsvSigner` 의 쿼리 꼴은 `context/TASK-0a.md` 4절 S4a 주다(TASK-0a 가 채운다). `parseSsvQuery`·`verifySsvCallback` 이 그 꼴을 받아야 하고, 실제 Google 꼴과 다르다고 확인되면 대역과 이 모듈을 같은 꼴로 맞추고 `impl/TASK-1.md` 에 적는다. 결과 처리 뒤 지우기(만료 열기 행, 240일 지난 건수 행)와 요청 발급 때 지우기(24시간 지난 요청 행)가 D1·파일 저장소에서도 같은 결과를 내야 한다. 요청 발급 쪽 지우기 호출은 TASK-0a 가 `handleAdRequest` 에 이미 둔다.

## 3. ADR-0037 2.11 가운데 이 task 몫

원본: 같은 파일 2.11

> - 배포 전. … 2. 운영 D1 에 이관을 적용한다(`d1:remote` 스크립트, integrations.md D1 줄). 표 추가만이라 지금 코드와 함께 돌아도 해가 없다. 적용 뒤 세 표의 `count(*)` 가 0 인지 적는다.
> - 실패 관측: Workers 로그의 `/api/ad-unlock/ssv` 403(`bad_signature`)·500 과 지우기 실패 줄, `/api/ad-unlock/requests` 500, GA4 실시간의 네 이벤트, 위 (다) 질의. 빌드 실패는 CIC-0001 로 막힌다.

S4a 주: 운영 이관 적용은 운영자 몫이다(release.json `target: none`). 이 task 는 이관 파일을 두고 `sqliteD1()` 이 그것을 적용하는지까지만 한다. 지우기 실패 로그 한 줄의 꼴은 기존 서버 로그 꼴을 따른다.

## 4. TC 원문

원본: `epics/ad-open-global/test-plan.md` 2절 (git_blob `6d9e11bbb9712b660f0e6a8d7d7b97c8c1f2f599`)

### TC-ad-open-global-010 서버 보상 건수 표는 날짜·상품·언어·건수 네 칸뿐이고 SSV 확인마다 그날 그 상품·언어 행이 1 늘며 식별 값이 없다
verifies: AC-ad-open-global-008; oracle: integration

> - 전제: 1절 「저장소 셋」·「열기 만들기」. 기대 칸 `COUNT_COLUMNS = ['kst_day', 'product', 'locale', 'reward_count']`(테스트 안 독립 상수). `seedSubject` 로 ko 결과 `R`, en 궁합 `M`.
> - 동작: 저장소마다 (1) `T0` 에 `R`(luck-deep, ko)을 토큰 A 로 연다. (2) `T0` 에 `R` 을 토큰 B 로 연다. (3) `T_LATE` 에 `M`(match-deep, en)을 토큰 A 로 연다. 매 요청에 분석 동의 쿠키를 넣지 않는다(SSV 콜백은 Google 서버가 부르는 요청이라 브라우저 쿠키가 없다). (4) `sqliteD1()` 에 `PRAGMA table_info(ad_reward_counts)` 를 돌린다. 파일 저장소는 (3) 뒤 그 디렉터리의 모든 파일 글을 읽는다.
> - 관측 결과: (1) 뒤 `listRewardCounts()` 가 `[{ kstDay: DAY0, product: 'luck-deep', locale: 'ko', count: 1 }]`, (2) 뒤 같은 행이 `count: 2` 이고 행이 하나다. (3) 뒤 `{ kstDay: DAY1, product: 'match-deep', locale: 'en', count: 1 }` 행이 더 생긴다. (4) 칸 이름 집합이 `COUNT_COLUMNS` 와 같고 `AD_REWARD_COUNT_COLUMNS` 와 차례까지 같다. `listRewardCounts()` 행 객체 키가 `kstDay`·`product`·`locale`·`count` 넷뿐이다. 건수 행의 어느 값에도 `R`·`M`·토큰·요청 ID·`PII` 가 없다. 파일 저장소에서 건수를 담은 파일 글에도 그 값들이 없다.

S4a 주(파일 저장소 판정): 「건수를 담은 파일 글에도 그 값들이 없다」 는 건수 표를 담은 파일만 본다. 요청·열기 기록(토큰·결과 ID 가 든다)은 건수 파일과 다른 파일에 둔다. 한 파일에 세 표를 함께 두면 이 단언이 red 다.

### 이 task 가 함께 덮는 TC(작성·배정은 다른 task)

TC-ad-open-global-003(서명 판정·재전송·늦은 콜백, TASK-3 `tested-by`)은 이 task 의 `handleSsvCallback`·D1·파일 저장소로 돈다. 원문은 `context/TASK-3.md` 4절이다. 이 task 의 V2 가 그 TC 의 서버 단계((1)·(3)~(8))를 같은 처리기로 미리 본다.
