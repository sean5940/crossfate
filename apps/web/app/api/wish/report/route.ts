/** 적으면 안 되는 글을 알린다. 본문에 번호나 열쇠를 받는다. */
import { handleReport } from "@/server/wish/room";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  return handleReport(request);
}
