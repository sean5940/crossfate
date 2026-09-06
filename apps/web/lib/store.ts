/**
 * 결과 저장소.
 *
 * 결과는 랜덤 아이디로 저장하고 생년월일은 URL에 넣지 않는다. 경쟁 서비스는
 * 입력을 슬러그에 인코딩하는데, 그러면 링크만으로 남의 생일을 복원할 수 있고
 * 궁합은 두 사람 생일이 한 주소에 들어간다.
 *
 * 지금은 파일에 쓴다. 인터페이스만 지키면 나중에 Supabase로 갈아끼울 수 있다.
 */

import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { BirthInput } from "@crossfate/engines";

const DATA_DIR = path.join(process.cwd(), ".data");
const READINGS_FILE = path.join(DATA_DIR, "readings.json");

export interface StoredReading {
  id: string;
  nickname?: string;
  input: BirthInput;
  createdAt: string;
}

export interface StoredMatch {
  id: string;
  a: string;
  b: string;
  createdAt: string;
}

interface Database {
  readings: Record<string, StoredReading>;
  matches: Record<string, StoredMatch>;
}

const EMPTY: Database = { readings: {}, matches: {} };

async function load(): Promise<Database> {
  try {
    const text = await readFile(READINGS_FILE, "utf8");
    const parsed = JSON.parse(text) as Partial<Database>;
    return { readings: parsed.readings ?? {}, matches: parsed.matches ?? {} };
  } catch {
    // 파일이 없으면 빈 데이터베이스에서 시작한다.
    return { ...EMPTY };
  }
}

async function save(db: Database): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(READINGS_FILE, JSON.stringify(db, null, 2), "utf8");
}

/** 주소창에 넣어도 부담 없는 짧은 아이디. */
function newId(): string {
  return randomBytes(6).toString("base64url");
}

export async function saveReading(
  input: BirthInput,
  nickname?: string,
): Promise<StoredReading> {
  const db = await load();
  const reading: StoredReading = {
    id: newId(),
    ...(nickname ? { nickname } : {}),
    input,
    createdAt: new Date().toISOString(),
  };
  db.readings[reading.id] = reading;
  await save(db);
  return reading;
}

export async function getReading(id: string): Promise<StoredReading | null> {
  const db = await load();
  return db.readings[id] ?? null;
}

export async function saveMatch(a: string, b: string): Promise<StoredMatch> {
  const db = await load();
  const match: StoredMatch = {
    id: newId(),
    a,
    b,
    createdAt: new Date().toISOString(),
  };
  db.matches[match.id] = match;
  await save(db);
  return match;
}

export async function getMatch(id: string): Promise<StoredMatch | null> {
  const db = await load();
  return db.matches[id] ?? null;
}

/** 사용자가 요청하면 실제로 지운다. 랜덤 아이디 방식이라 가능한 일이다. */
export async function deleteReading(id: string): Promise<boolean> {
  const db = await load();
  if (!db.readings[id]) return false;
  delete db.readings[id];
  await save(db);
  return true;
}
