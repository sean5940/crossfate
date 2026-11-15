/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-1 이 채우는 스텁 */
// 연기 테스트 표지 확인 요청(ADR-0031 6절). 지금은 스텁이라 빈 본문 404 만 낸다.
// 몸체는 handleSmokeMarkerCheck 결과가 200 이면 JSON { unmarked }, 그 밖이면 빈 본문과 그 상태 코드를 낸다.

export async function POST(request: Request): Promise<Response> {
  return new Response(null, { status: 404 });
}
