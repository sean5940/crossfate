// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const released = vi.hoisted(() => ({ group: true }));
const actions = vi.hoisted(() => ({
  createGroup: vi.fn(),
  joinGroup: vi.fn(),
  leaveGroup: vi.fn(),
  deleteGroup: vi.fn(),
}));

vi.mock("@/server/fortune-calendar/release", () => ({ isPhaseReleased: () => released.group }));
vi.mock("@/server/groups/group-actions", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/groups/group-actions")>()),
  ...actions,
}));

import { POST as create } from "@/app/api/groups/route";
import { POST as deleteRoute } from "@/app/api/groups/[id]/delete/route";
import { POST as join } from "@/app/api/groups/[id]/join/route";
import { POST as leave } from "@/app/api/groups/[id]/leave/route";

const ctx = { params: Promise.resolve({ id: "g1" }) };
const post = (path: string, init: RequestInit = {}) => new Request(`http://localhost${path}`, { method: "POST", ...init });
const jsonBody = (body: unknown) => ({
  headers: { "content-type": "application/json", cookie: "own_r1=sig" },
  body: JSON.stringify(body),
});

beforeEach(() => {
  released.group = true;
  for (const fn of Object.values(actions)) fn.mockReset();
});

describe("group 단계가 닫힌 route", () => {
  it("네 route 모두 본문 없는 404 이고 action 을 부르지 않는다", async () => {
    released.group = false;
    const responses = [
      await create(post("/api/groups", jsonBody({ resultId: "r1", requestId: "c1", locale: "ko" }))),
      await join(post("/api/groups/g1/join", { body: new FormData() }), ctx),
      await leave(post("/api/groups/g1/leave"), ctx),
      await deleteRoute(post("/api/groups/g1/delete"), ctx),
    ];
    expect(responses.map((r) => r.status)).toEqual([404, 404, 404, 404]);
    expect(await Promise.all(responses.map((r) => r.text()))).toEqual(["", "", "", ""]);
    for (const fn of Object.values(actions)) expect(fn).not.toHaveBeenCalled();
  });
});

describe("만들기 route", () => {
  it("본문 세 칸과 쿠키 헤더를 action 에 넘기고 결과 상태를 낸다", async () => {
    actions.createGroup.mockResolvedValue({ status: "created", groupId: "g1", groupPath: "/ko/group/g1", invitePath: "/ko/group/g1/join" });
    const res = await create(post("/api/groups", jsonBody({ resultId: "r1", requestId: "c1", locale: "ko" })));
    expect(res.status).toBe(200);
    expect(actions.createGroup).toHaveBeenCalledWith({ resultId: "r1", requestId: "c1", locale: "ko" }, "own_r1=sig");
  });

  it("본문이 JSON 이 아니거나 칸이 문자열이 아니면 invalid_input 400 이다", async () => {
    const notJson = await create(post("/api/groups", { body: "not json" }));
    const wrongType = await create(post("/api/groups", jsonBody({ resultId: 1, requestId: "c1", locale: "ko" })));
    for (const res of [notJson, wrongType]) {
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ status: "error", code: "invalid_input" });
    }
    expect(actions.createGroup).not.toHaveBeenCalled();
  });
});

describe("들어오기 route", () => {
  const joinForm = () => {
    const form = new FormData();
    form.set("requestId", "j1");
    form.set("locale", "ko");
    return form;
  };

  it("joined 면 Set-Cookie 헤더를 달고 본문에서 setCookie 칸을 뺀다", async () => {
    actions.joinGroup.mockResolvedValue({ status: "joined", groupId: "g1", resultId: "r2", groupPath: "/ko/group/g1", setCookie: "own_r2=sig; Path=/" });
    const res = await join(post("/api/groups/g1/join", { body: joinForm() }), ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toBe("own_r2=sig; Path=/");
    expect(await res.json()).toEqual({ status: "joined", groupId: "g1", resultId: "r2", groupPath: "/ko/group/g1" });
    expect(actions.joinGroup.mock.calls[0]?.[0]).toMatchObject({ groupId: "g1", requestId: "j1", locale: "ko" });
  });

  it("setCookie 가 빈 문자열이면 헤더를 달지 않는다", async () => {
    actions.joinGroup.mockResolvedValue({ status: "joined", groupId: "g1", resultId: "r2", groupPath: "/ko/group/g1", setCookie: "" });
    const res = await join(post("/api/groups/g1/join", { body: joinForm() }), ctx);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("full 은 409 이고 헤더가 없다", async () => {
    actions.joinGroup.mockResolvedValue({ status: "full" });
    const res = await join(post("/api/groups/g1/join", { body: joinForm() }), ctx);
    expect(res.status).toBe(409);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("multipart 로 읽을 수 없는 본문이면 invalid_input 400 이다", async () => {
    const res = await join(post("/api/groups/g1/join", { body: "plain", headers: { "content-type": "text/plain" } }), ctx);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ status: "error", code: "invalid_input" });
    expect(actions.joinGroup).not.toHaveBeenCalled();
  });
});

describe("나가기·지우기 route", () => {
  it("나가기는 params 와 쿠키만 넘기고 action 결과를 그대로 낸다", async () => {
    actions.leaveGroup.mockResolvedValue({ status: "left", groupDeleted: false });
    const res = await leave(post("/api/groups/g1/leave", { headers: { cookie: "own_r1=sig" } }), ctx);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "left", groupDeleted: false });
    expect(actions.leaveGroup).toHaveBeenCalledWith({ groupId: "g1" }, "own_r1=sig");
  });

  it("지우기는 forbidden 을 403 으로 낸다", async () => {
    actions.deleteGroup.mockResolvedValue({ status: "error", code: "forbidden" });
    const res = await deleteRoute(post("/api/groups/g1/delete"), ctx);
    expect(res.status).toBe(403);
    expect(actions.deleteGroup).toHaveBeenCalledWith({ groupId: "g1" }, null);
  });
});
