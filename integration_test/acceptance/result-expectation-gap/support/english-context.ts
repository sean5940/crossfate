/**
 * 영어 화면이 열린 문맥을 만드는 `@/i18n/config` 대체 값이다.
 *
 * 결과 페이지의 404 는 켜진 언어 판정(`enabledLocales`·`isEnabledLocale`·`isLocaleEnabled`) 한 곳에서 난다.
 * 그 셋을 ko·en 켬으로 바꾸면 영어 렌더가 열린다. 환경 값(`ENABLED_LOCALES`·`GLOBAL_LAUNCH`)은 건드리지 않는다.
 * `isGlobalLaunchEnabled` 는 `options.globalLaunch` 가 참일 때만 true 로 바꾼다.
 * 기본은 끈 채로 둔다. 페이지가 이 값을 `isPaidSaleOpen(locale, globalLaunch)` 에 넘기면 영어 유료 판매가 열려
 * `en` 의 빈 `01.paid_slot` 기대값(테스트 계획 TC-001·006·007·035, ADR-0021)과 어긋난다.
 * 모듈 대체는 밖에서 부르는 export 만 바꾼다. 같은 모듈 안의 `localePath` 가 부르는 `isGlobalLaunchEnabled` 는 원래 값 그대로다.
 *
 * 시험 파일은 머리에 아래 두 줄을 복사한다.
 *
 *   vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/english-context")).englishConfigModule(await importOriginal()));
 *   afterAll(() => { vi.doUnmock("@/i18n/config"); vi.resetModules(); });
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

type ConfigModule = typeof import("@/i18n/config");

export type EnglishContextOptions = { globalLaunch?: boolean };

const isOn = (value: string): boolean => value === "ko" || value === "en";

/** 원래 모듈을 펼치고 켜진 언어 판정 셋을 ko·en 켬으로 바꾼 값을 낸다. */
export function englishConfigModule(original: ConfigModule, options: EnglishContextOptions = { globalLaunch: false }): ConfigModule {
  return {
    ...original,
    enabledLocales: () => original.SUPPORTED_LOCALES.filter(isOn),
    isEnabledLocale: isOn,
    isLocaleEnabled: isOn,
    ...(options.globalLaunch === true ? { isGlobalLaunchEnabled: () => true } : {}),
  } as ConfigModule;
}
