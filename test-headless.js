// Headless test for the Windrift Deck bar + pause build.
// Runs the game's <script> in a vm with DOM/canvas/audio stubs and drives the
// exported hooks: bar seating, the 50/50 bar gamble (RNG stubbed both ways),
// stool turnover, pause freezing the sim, plus a 600-frame soak.
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log('  ok -', name); }
  else { failed++; console.log('  FAIL -', name); }
}

function universalStub() {
  const fn = function () { return proxy; };
  const proxy = new Proxy(fn, {
    get(t, k) {
      if (k === 'width') return 120;
      if (k === Symbol.toPrimitive) return () => 0;
      return proxy;
    },
    apply() { return proxy; },
    set() { return true; }
  });
  return proxy;
}

function makeCtx() {
  const grad = { addColorStop() {} };
  return {
    canvas: null,
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 120 }),
    getImageData: () => ({ data: [] })
  };
}

// rng: if given, Math.random always returns it (deterministic gamble tests)
function makeEnv(rng) {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  const ctxStub = new Proxy(makeCtx(), {
    get(t, k) { if (k in t) return t[k]; return typeof k === 'string' ? (() => {}) : undefined; },
    set() { return true; }
  });
  const canvas = {
    getContext: () => ctxStub,
    addEventListener() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 })
  };
  const elStub = { appendChild() {}, addEventListener() {}, style: {}, textContent: '' };
  let rafCb = null;
  const mathStub = Object.create(Math);
  if (rng !== undefined) mathStub.random = () => rng;
  const sandbox = {
    console, Math: mathStub, JSON, Date, setTimeout, clearTimeout,
    localStorage,
    document: {
      getElementById: id => (id === 'game' ? canvas : Object.assign({}, elStub)),
      createElement: () => Object.assign({}, elStub),
      addEventListener() {},
      hidden: false
    },
    navigator: { userActivation: null },
    AudioContext: universalStub(),
    webkitAudioContext: universalStub(),
    fetch: () => Promise.reject(new Error('offline')),
    requestAnimationFrame: cb => { rafCb = cb; return 1; },
    module: { exports: {} },
    addEventListener() {},
    innerWidth: 1200, innerHeight: 800
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox, { filename: 'fonlytable.js' });
  return { api: sandbox.module.exports, store, frame: ts => { const cb = rafCb; rafCb = null; if (cb) cb(ts); } };
}

function partyById(api, id) {
  let found = null;
  api.state().parties.forEach(p => { if (p.id === id) found = p; });
  return found;
}

/* ---------- the bar exists, laid out clear of every table ---------- */
{
  const { api } = makeEnv(0.9);
  api.startService();
  const st = api.state();
  check('bar has exactly 4 stools', st.barStools.length === 4 && st.bar.stools === 4);
  check('all stools start free', st.barStools.every(s => s.state === 'free'));
  check('still ten tables', st.tables.length === 10);
  const barZone = { x: 700, y: 164, w: 244, h: 80 }; // counter + stool row
  const overlap = st.tables.some(t =>
    t.x < barZone.x + barZone.w && t.x + t.w > barZone.x &&
    t.y < barZone.y + barZone.h && t.y + t.h > barZone.y);
  check('no table overlaps the bar zone', !overlap);
  const stoolXs = st.barStools.map(s => s.cx);
  check('stools spread along the bar', stoolXs[0] >= st.bar.x && stoolXs[3] < st.bar.x + st.bar.w);
}

/* ---------- solo accepts the bar (RNG stubbed to accept) ---------- */
{
  const { api } = makeEnv(0.9); // random() >= 0.5 -> they sit
  api.startService();
  const solo = api.spawnWalkin(1);
  check('solo is at the door', partyById(api, solo.id).status === 'door');
  const coversBefore = api.state().covers;
  const r = api.seatAtBar(solo.id);
  const st = api.state();
  check('seatAtBar returns true on accept', r === true);
  check('solo is seated', partyById(api, solo.id).status === 'seated');
  check('one stool is occupied by the solo', st.barStools.filter(s => s.state === 'seated' && s.partyId === solo.id).length === 1);
  check('covers +1', st.covers === coversBefore + 1);
  check('bar seat counts as a perfect fit', st.perfectFits === 1);

  // the stool frees itself when the sit ends — no bussing
  const stool = st.barStools.find(s => s.partyId === solo.id);
  stool.freeAt = st.gameMin; // sit is over
  api.update(0.1);
  const st2 = api.state();
  check('stool frees itself after the sit', st2.barStools.find(s => s.i === stool.i).state === 'free');
  check('solo is done after the sit', partyById(api, solo.id).status === 'done');
}

/* ---------- solo refuses the bar (RNG stubbed to refuse) ---------- */
{
  const { api } = makeEnv(0.1); // random() < 0.5 -> "no thank you"
  api.startService();
  const solo = api.spawnWalkin(1);
  const r = api.seatAtBar(solo.id);
  const st = api.state();
  check('seatAtBar returns refused on the coin-flip loss', r === 'refused');
  check('refused solo has left', partyById(api, solo.id).status === 'left');
  check('refused solo is out of the door queue', !api.doorList().some(p => p.id === solo.id));
  check('no stool taken by a refusal', st.barStools.every(s => s.state === 'free'));
  check('refusal seats nobody and costs no strike', st.covers === 0 && st.strikes === 0);
}

/* ---------- the bar is solos-only, and it fills up ---------- */
{
  const { api } = makeEnv(0.9);
  api.startService();
  const trio = api.spawnWalkin(3);
  check('party of 3 cannot take the bar', api.seatAtBar(trio.id) === false);
  check('party of 3 is still at the door', partyById(api, trio.id).status === 'door');
  for (let i = 0; i < 4; i++) {
    const s = api.spawnWalkin(1);
    check('solo ' + (i + 1) + ' takes stool ' + (i + 1), api.seatAtBar(s.id) === true);
  }
  const fifth = api.spawnWalkin(1);
  check('fifth solo finds the bar full', api.seatAtBar(fifth.id) === false);
  check('fifth solo is still at the door', partyById(api, fifth.id).status === 'door');
}

/* ---------- solos can still take a regular table ---------- */
{
  const { api } = makeEnv(0.9);
  api.startService();
  const solo = api.spawnWalkin(1);
  const freeIdx = api.state().tables.findIndex(t => t.state === 'free');
  check('solo still seats at a table', api.seat(solo.id, freeIdx) === true);
  check('solo seated at the table', partyById(api, solo.id).status === 'seated');
}

/* ---------- pause freezes the sim exactly ---------- */
{
  const env = makeEnv(0.9);
  const { api } = env;
  api.startService();
  let ts = 0;
  for (let i = 0; i < 10; i++) { ts += 50; env.frame(ts); }
  const before = api.state().gameMin;
  check('clock runs while unpaused', before > 0);
  api.setPaused(true);
  check('paused flag set', api.state().paused === true);
  for (let i = 0; i < 40; i++) { ts += 50; env.frame(ts); }
  check('game clock frozen while paused', api.state().gameMin === before);
  api.setPaused(false);
  for (let i = 0; i < 10; i++) { ts += 50; env.frame(ts); }
  check('clock resumes after unpause', api.state().gameMin > before);
}

/* ---------- soak: 600 frames of live service, no errors ---------- */
{
  const env = makeEnv(undefined);
  const { api } = env;
  api.startService();
  let ts = 0, threw = null;
  try {
    for (let i = 0; i < 600; i++) { ts += 50; env.frame(ts); }
  } catch (e) { threw = e; }
  check('600 frames run without errors', threw === null);
  check('service still in a sane state', ['playing', 'over'].includes(api.state().state));
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
