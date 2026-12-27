/**
 * 배포할 묶음을 그대로 싣고 시각과 나라를 바꿔 가며 화면을 그려 주는 껍데기다. 이 기기에서만 돈다.
 * 요청 하나에 화면 하나의 물음을 모두 받는다. 앞에서 보낸 글과 같은 글은 다시 보내지 않고 번호만 적는다.
 */
import { refusingDb, state } from "./clock.mjs";
import app from "../../../.open-next/worker.js";

async function render({ now, path, headers, country }, env, ctx) {
  state.now = now;
  state.touched = [];
  state.assets = env.ASSETS;
  const asked = new Request(`https://crossfate.app${path}`, { headers, cf: { country } });
  const response = await app.fetch(asked, { ...env, DB: refusingDb }, ctx);
  const body = await response.text();
  return { status: response.status, headers: [...response.headers], body, touched: state.touched };
}

const shell = {
  async fetch(request, env, ctx) {
    if (request.method !== "POST") return new Response("ready");
    const bodies = [];
    const answers = [];
    for (const ask of await request.json()) {
      const { body, ...rest } = await render(ask, env, ctx);
      const known = bodies.indexOf(body);
      answers.push({ ...rest, body: known === -1 ? bodies.push(body) - 1 : known });
    }
    return Response.json({ bodies, answers });
  },
};

export default shell;
