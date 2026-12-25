/** 여럿이 이어 칠 새 종을 만든다. */
import { handleCreateBell } from "@/server/bell/bell-room";

export async function POST(request: Request): Promise<Response> {
  return handleCreateBell(request);
}
