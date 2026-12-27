/** 쓴 사람이 소원지를 내린다. 소유 쿠키를 본다. */
import { handleTakeDown } from "@/server/wish/room";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ key: string }> }): Promise<Response> {
  return handleTakeDown(request, (await params).key);
}
