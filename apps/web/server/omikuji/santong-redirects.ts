// 옛 뽑기 주소(/omikuji)를 새 주소(/santong)로 영구히 넘기는 규칙. next.config 가 읽는 모듈이라 import 를 두지 않는다.

export interface SantongRedirectRule {
  source: string;
  destination: string;
  permanent: true;
}

/**
 * 화면 셋(뽑기·결과·공유)만 넘긴다. `/omikuji/art`·`/omikuji/og` 같은 그림 파일은 옛 자리에 그대로 있어 건드리지 않는다.
 * 이미 퍼진 공유 링크가 끊기면 안 되므로 지우지 않는다. 물음표 뒤 유입 표시는 Next 가 그대로 옮긴다.
 */
export function santongRedirects(): readonly SantongRedirectRule[] {
  return ["", "/ko"].flatMap((prefix) =>
    ["", "/result/:day/:n", "/s/:shareId"].map((rest) => ({
      source: `${prefix}/omikuji${rest}`,
      destination: `/santong${rest}`,
      permanent: true as const,
    })),
  );
}
