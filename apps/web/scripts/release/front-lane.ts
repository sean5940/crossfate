/**
 * 뒤를 배포할 때 앞단(`front/`)을 끄고 새 저장본으로 다시 켜는 차례다.
 *
 * 앞단에는 `versions upload` 와 `versions deploy` 만 쓴다. Worker 를 만들거나 Route 를 바꾸는 명령은 여기에 두지 않는다.
 * 끄지 못하면 던져서 뒤 배포를 멈춘다. 그 뒤의 일은 실패해도 던지지 않고 까닭만 돌려준다. 그때 앞단은 꺼진 채 남는다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { parseActiveVersion, tailMessage, UPLOADED_VERSION_ID, type CommandRunner } from "./cloudflare-target.ts";
import type { ReleaseConfig } from "./types.ts";

export interface FrontLane {
  /** 앞단을 꺼진 판으로 바꾼다. 이미 꺼져 있으면 아무것도 하지 않는다. 끄지 못하면 던진다. */
  turnOff(): Promise<void>;
  /** 꺼졌는지 보고 켜져 있으면 끈다. 보고에 적을 한 줄을 돌려준다. 던지지 않는다. */
  leaveOff(reason: string): Promise<string>;
  /** 지금 있는 빌드 산출물로 저장본을 뜬다. 성공하면 null, 못 뜨면 까닭이다. 던지지 않는다. */
  capture(commit: string): Promise<string | null>;
  /** 저장본을 운영과 견준 뒤 켠다. 보고에 적을 한 줄을 돌려준다. 던지지 않는다. */
  turnOn(commit: string, backVersionId: string | null): Promise<string>;
}

const FRONT_CONFIG = "front/wrangler.jsonc";
/** 승인을 기다리는 커밋이 몇 개 겹칠 수 있어 최근 것 몇 벌은 남긴다. 한 벌이 30MB 쯤이다. */
const KEPT_CAPTURES = 3;

export function defaultFrontDir(): string {
  return join(homedir(), ".cache", "crossfate-release", "front");
}

const errorText = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** 앞단을 쓰지 않는 설정이면 null 이다. 그때 배포는 앞단 일을 모두 건너뛴다. */
export function createFrontLane(options: {
  runner: CommandRunner;
  config: ReleaseConfig;
  env: Readonly<Record<string, string | undefined>>;
  cwd: string;
  dir: string;
}): FrontLane | null {
  const { runner, config, env, cwd, dir } = options;
  const front = config.front;
  if (!front?.enabled) return null;
  const folder = (commit: string) => join(dir, commit.replace(/[^A-Za-z0-9]/g, "_"));

  async function must(label: string, args: readonly string[]): Promise<{ stdout: string; stderr: string }> {
    const result = await runner.run("corepack", ["pnpm", ...args], { cwd, env: { ...env, CI: "true" } });
    if (result.code !== 0) throw new Error(`${label}: ${tailMessage(result)}`);
    return result;
  }
  const wrangler = (label: string, args: readonly string[]) => must(label, ["exec", "wrangler", ...args]);
  const activeVersion = async (more: readonly string[]) =>
    parseActiveVersion((await wrangler("활성 판을 읽지 못했다", ["deployments", "status", "--json", ...more])).stdout).versionId;
  const show = (versionId: string) =>
    wrangler("앞단 판을 바꾸지 못했다", ["versions", "deploy", `${versionId}@100%`, "--yes", "--config", FRONT_CONFIG]);
  const upload = async (configPath: string, tag: string): Promise<string> => {
    const uploaded = await wrangler("앞단 판을 올리지 못했다", ["versions", "upload", "--config", configPath, "--tag", tag]);
    const versionId = UPLOADED_VERSION_ID.exec(`${uploaded.stdout}\n${uploaded.stderr}`)?.[1];
    if (versionId === undefined) throw new Error("올린 앞단 판의 id 를 읽지 못했다");
    return versionId;
  };

  let offVersion = front.offVersion;

  async function turnOff(): Promise<void> {
    if (!offVersion) throw new Error("앞단을 끄지 못했다: release.config.json 의 front.offVersion 이 비었다");
    if ((await activeVersion(["--config", FRONT_CONFIG])) === offVersion) return;
    try {
      await show(offVersion);
    } catch {
      // Cloudflare 는 최근 판 100개만 다시 내준다. 적어 둔 판이 그 밖으로 밀렸으면 같은 설정을 새로 올려 낸다.
      offVersion = await upload(FRONT_CONFIG, "off");
      await show(offVersion);
    }
    const now = await activeVersion(["--config", FRONT_CONFIG]);
    if (now !== offVersion) throw new Error(`앞단을 끄지 못했다: 활성 판이 ${now} 이다`);
  }

  async function leaveOff(reason: string, word = "꺼 둠"): Promise<string> {
    try {
      await turnOff();
      return `${word}. ${reason}`;
    } catch (offError) {
      return `끄지 못했다. 손으로 꺼야 한다. ${reason} ; ${errorText(offError)}`;
    }
  }

  return {
    turnOff,
    leaveOff: (reason) => leaveOff(reason),

    async capture(commit) {
      try {
        mkdirSync(dir, { recursive: true });
        const old = readdirSync(dir)
          .map((name) => ({ path: join(dir, name), at: statSync(join(dir, name)).mtimeMs }))
          .sort((a, b) => b.at - a.at)
          .slice(KEPT_CAPTURES - 1);
        for (const { path } of old) rmSync(path, { recursive: true, force: true });
        const run = () => must("저장본을 뜨지 못했다", ["front:capture", "--out", folder(commit)]);
        // 뜨는 서버가 한 번 500 을 낸 적이 있다. 감시와 나란히 돌아 한 번 더 떠도 배포가 늦어지지 않는다.
        await run().catch(run);
        return null;
      } catch (error) {
        return errorText(error);
      }
    },

    async turnOn(commit, backVersionId) {
      const origin = ["--origin", config.productionOrigin];
      const version = join(folder(commit), "version");
      const sameBack = async () => {
        const back = await activeVersion([]);
        if (back !== backVersionId) throw new Error(`뒤의 활성 판이 ${back} 로 바뀌었다`);
      };
      let shown = false;
      try {
        if (backVersionId === null) throw new Error("뒤의 활성 판을 모른다");
        await must("앞단 판을 만들지 못했다", ["front:version", "build", "--capture", join(folder(commit), "capture.json"), "--out", version, ...origin]);
        const compared = await must("저장본이 운영과 다르다", ["front:version", "compare", "--dir", version, "--drop", ...origin]);
        const counted = compared.stdout.split("\n").find((line) => line.startsWith("같음")) ?? "쪽 수를 읽지 못함";
        if (front.attachedSteps.length === 0) throw new Error(`붙인 길이 없다고 적혀 있어 켜지 않았다 (${counted})`);
        const versionId = await upload(join(version, "wrangler.json"), commit);
        // 견주고 올리는 사이에 뒤가 바뀌었으면 켜지 않는다.
        await must("뒤의 열쇠가 바뀌었다", ["front:version", "key", "--dir", version, ...origin]);
        await sameBack();
        shown = true;
        await show(versionId);
        // 켜는 사이에 겹쳐 돈 배포가 뒤를 바꿨으면 끈다.
        await sameBack();
        await must("켠 앞단의 답이 저장본과 다르다", ["front:version", "served", "--dir", version, "--steps", front.attachedSteps.join(","), ...origin]);
        return `켬 ${versionId} (${counted})`;
      } catch (error) {
        return leaveOff(errorText(error), shown ? "켰다가 끔" : "꺼 둠");
      }
    },
  };
}
