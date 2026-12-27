/** 1,000원 소원지를 저장하고 결제창에 넣을 값을 준다. 팔지 않는 때는 404 다. */
import { handleStartWish } from "@/server/wish/start";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleStartWish(request);
}
