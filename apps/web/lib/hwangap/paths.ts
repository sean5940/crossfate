/** 언어 접두어가 없는 주소다. 넣은 생일은 주소에 붙이지 않는다. */
export const HWANGAP_PATH = "/hwangap";

/** 첫 화면의 단추가 내려가는 자리다. */
export const HWANGAP_TOOL_ID = "find";
export const HWANGAP_WHO_ID = "who";

/** 화면 요소의 Key 다. 넣은 생일은 Key 에도 싣지 않는다. */
export const hwangapKey = (name: string): string => `ux.hwangap.01.${name}`;
