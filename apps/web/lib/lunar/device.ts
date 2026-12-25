/** 달력 파일을 여는 곳을 브라우저 이름으로 가른다. */

export type LunarDevice = "ios" | "ios_chrome" | "android" | "desktop" | "kakao" | "in_app";

/**
 * 앱 안 브라우저에서는 파일이 받아지지 않거나 확인하지 못했다. 카카오톡은 바깥 브라우저를 여는 주소가 있어 따로 가른다.
 * 인스타그램·페이스북·라인도 확인하지 못해 네이버 앱과 같게 둔다.
 * 아이패드 사파리는 이름이 맥과 같아 손가락 수로 가른다.
 */
export function lunarDevice(userAgent: string, touchPoints = 0): LunarDevice {
  if (/KAKAOTALK/i.test(userAgent)) return "kakao";
  if (/NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\//i.test(userAgent)) return "in_app";
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) {
    return /CriOS/.test(userAgent) ? "ios_chrome" : "ios";
  }
  return /Android/.test(userAgent) ? "android" : "desktop";
}

export const isInApp = (device: LunarDevice): device is "kakao" | "in_app" => device === "kakao" || device === "in_app";

/** 카카오톡에서 바깥 브라우저로 여는 주소다. 쪽 주소만 싣고 넣은 값은 싣지 않는다. 공식 문서를 찾지 못한 길이다. */
export const kakaoOpenUrl = (pageUrl: string): string => `kakaotalk://web/openExternal?url=${encodeURIComponent(pageUrl)}`;
