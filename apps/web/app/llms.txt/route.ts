// TASK-0a 스텁, 표지가 켜졌을 때의 200 응답은 TASK-7 이 채운다. 지금은 항상 404 다.
export const dynamic = "force-static";

export function GET(): Response {
  return new Response(null, { status: 404 });
}
