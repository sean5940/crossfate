// 배포 빌드 환경 기본값. 의존 없이 Node 만으로 돈다(build.mjs 가 부른다).
//
// Next 는 아래 세 값을 빌드 때 코드에 박는다(글자 그대로 적은 process.env 참조를 치환한다).
// 하네스 배포(release:build)는 사람이 손으로 넘기던 이 값이 없어 영어판이 404 가 되고
// 사이트맵·구조화 데이터가 꺼진 채 나갔다(2026-11-29 운영 확인). 값이 비어 있을 때만
// 운영 기본값으로 채우고, 이미 넘어온 값은 그대로 둔다(끄려면 명시한 다른 값을 준다).
//
// GLOBAL_SALES(해외 판매)는 사업 결정이라 여기서 켜지 않는다.

/** 운영 빌드에서 기본으로 켜 두는 스위치. 비밀이 아니다. */
export const RELEASE_BUILD_DEFAULTS = Object.freeze({
  GLOBAL_LAUNCH: "on",
  ENABLED_LOCALES: "ko,en,ja,zh-hant,th",
  SEO_GEO_AEO_INDEXING: "on",
});

/**
 * 빈 값(없음·빈 문자열·공백)인 키만 기본값으로 채운 새 환경 객체를 돌려준다.
 * @param {Record<string, string | undefined>} env
 * @returns {Record<string, string | undefined>}
 */
export function withReleaseDefaults(env) {
  const next = { ...env };
  for (const [key, value] of Object.entries(RELEASE_BUILD_DEFAULTS)) {
    const current = next[key];
    if (current === undefined || current.trim() === "") next[key] = value;
  }
  return next;
}
