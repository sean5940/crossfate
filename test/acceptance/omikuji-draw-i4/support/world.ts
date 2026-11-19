/**
 * 시험 세계를 만들고 치우는 도우미다. 앞 증분 계획 1절 「시험 세계」를 그대로 가져오므로 앞 증분 도우미를 다시 내보낸다.
 *
 * - integration TC 는 `db` 가 `'sqlite'`·`'file'` 두 가지에서 같은 단언으로 돈다(`DB_KINDS`). TC-003·006 은 `'sqlite'` 만 쓴다.
 * - widget TC 는 `db: 'memory'` 만 쓴다. jsdom 시험 파일은 머리에서 `sqliteD1` 을 node 전용 대체로 바꾼다.
 * - 파일 세계의 임시 폴더는 `disposeWorlds()` 가 지운다. 시험은 `afterEach` 에서 부른다.
 */

export { DB_KINDS, WORLD_ROOT_PREFIX, disposeWorlds, makeWorld, seed, sid, type DbKind, type OmikujiTestWorld, type SeedInput } from "../../omikuji-draw-i3/support/world";
