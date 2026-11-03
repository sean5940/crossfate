// 운영 주소 원천. 요청 호스트를 읽지 않고 빌드 때 박힌 환경값만 쓴다.

export class SiteOriginError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SiteOriginError";
  }
}

/**
 * 운영 주소(origin). process.env.NEXT_PUBLIC_SITE_URL 을 글자 그대로 적어야
 * Next 가 빌드 때 값을 치환한다. 호출할 때마다 읽는다.
 */
export function getSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw === undefined || raw.trim() === "") {
    throw new SiteOriginError("NEXT_PUBLIC_SITE_URL 이 없습니다");
  }
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new SiteOriginError(`NEXT_PUBLIC_SITE_URL 이 주소가 아닙니다: ${raw}`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new SiteOriginError(`NEXT_PUBLIC_SITE_URL 은 http 나 https 여야 합니다: ${raw}`);
  }
  return url.origin;
}

/** 슬래시로 시작하는 경로를 운영 주소의 절대 주소로 만든다. 홈 '/' 의 끝 슬래시는 지킨다. */
export function absoluteUrl(path: string): string {
  if (!path.startsWith("/")) {
    throw new Error(`absoluteUrl 의 경로는 슬래시로 시작해야 합니다: ${path}`);
  }
  return getSiteOrigin() + path;
}

/** WebSite.url 과 Organization.url 이 쓰는 홈 주소. 언어와 상관없이 운영 주소 하나다. */
export function siteRootUrl(): string {
  return absoluteUrl("/");
}
