/** 지금 요청의 Cookie 헤더 원문이다. 헤더가 없으면 null 이다. */
import "server-only";

import { headers } from "next/headers";

export async function readRequestCookieHeader(): Promise<string | null> {
  return (await headers()).get("cookie");
}
