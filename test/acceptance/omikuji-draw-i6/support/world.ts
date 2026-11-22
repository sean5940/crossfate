/**
 * 시험 세계다(앞 증분 계획 1절 「시험 세계」). `createOmikujiTestWorld` 로 세계를 만들고 시드·공유 ID 를 붙이는 앞 증분 도우미를 다시 내보낸다.
 * jsdom 시험은 `db: 'memory'` 만 쓴다. 걷기는 `disposeWorlds()` 다.
 */

export { DB_KINDS, WORLD_ROOT_PREFIX, disposeWorlds, makeWorld, seed, sid, type DbKind, type OmikujiTestWorld, type SeedInput } from "../../omikuji-draw-i5/support/world";
