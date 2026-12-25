/** 종이 지금까지 울린 횟수를 돌려준다. */
import { handleReadBell } from "@/server/bell/bell-room";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return handleReadBell((await params).id);
}
