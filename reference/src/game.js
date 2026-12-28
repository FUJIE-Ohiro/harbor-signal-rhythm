export function grade(delta) {
  const distance = Math.abs(delta);
  return distance <= 45 ? '准' : distance <= 90 ? '近' : '漏';
}

// wall 是 performance.now() 的取样值，允许测试注入同一单位的单调时间。
export class Game {
  constructor(level) {
    this.level = level;
    this.reset(0);
    this.phase = 'ready';
    this.log = [];
  }

  reset(wall) {
    this.anchor = wall;
    this.offset = 0;
    this.ms = this.score = this.combo = this.best = this.hits = 0;
    this.phase = 'play';
    this.held = new Set();
    this.results = [];
    this.flash = { L: -1000, R: -1000 };
    this.log = [{ wall, ms: 0, kind: 'start' }];
  }

  tick(wall) {
    if (this.phase !== 'play') return;
    const target = Math.min(this.level.duration, Math.floor(this.offset + (wall - this.anchor)));
    while (this.ms < target) {
      this.ms++;
      const note = this.level.notes[this.results.length];
      if (note && this.ms === note.at + 91) this.judge(note, '漏', '超时');
    }
    if (this.ms === this.level.duration) {
      this.phase = this.hits >= this.level.need ? 'win' : 'lose';
      this.log.push({wall, ms: this.ms, kind: this.phase});
    }
  }

  judge(note, label, why) {
    const entry = {i: this.results.length, side: note.side, ms: this.ms,
      delta: this.ms - note.at, label, why};
    this.results.push(entry);
    if (label === '漏') {
      this.combo = 0;
    } else {
      this.hits++;
      this.score += label === '准' ? 100 : 60;
      this.best = Math.max(this.best, ++this.combo);
    }
  }

  input(kind, wall, side = '', repeat = false) {
    this.tick(wall);
    if (repeat && kind !== 'down') return;
    if (kind === 'reset' || (kind === 'toggle' && !['play','pause'].includes(this.phase))) {
      this.reset(wall);
      return;
    }
    if (!['play','pause'].includes(this.phase)) return;
    const row = {wall, ms: this.ms, kind, side, repeat};
    this.log.push(row);
    if (kind === 'toggle' || kind === 'hide') {
      if (this.phase === 'play') {
        this.offset += wall - this.anchor;
        this.phase = 'pause';
        this.held.clear();
      } else if (kind === 'toggle') {
        this.anchor = wall;
        this.phase = 'play';
      }
      row.action = this.phase;
      return;
    }
    if (this.phase !== 'play') return row.action = '暂停';
    if (kind === 'up') {
      this.held.delete(side);
      return row.action = '松开';
    }
    if (kind !== 'down' || !['L','R'].includes(side)) return;
    if (repeat || this.held.has(side)) return row.action = '保持';
    this.held.add(side);
    this.flash[side] = this.ms;
    const note = this.level.notes[this.results.length];
    if (!note || this.ms < note.at - 180) return row.action = '空按';
    const same = note.side === side;
    const label = same ? grade(this.ms - note.at) : '漏';
    this.judge(note, label, same ? '同侧' : '错侧');
    return row.action = label;
  }
}

// 所有可见数据都从同一逻辑快照派生，渲染端不再计时。
export function view(g) {
  const last = g.results.at(-1);
  const counts = {'准':0, '近':0, '漏':0};
  for (const r of g.results) counts[r.label]++;
  const active = ['play','pause'].includes(g.phase);
  const lamps = {};
  for (const side of ['L','R']) {
    const next = g.level.notes.slice(g.results.length).find(n => n.side === side);
    const until = next ? next.at - g.ms : Infinity;
    const approach = active && until <= 720 ? Math.max(0, until / 720) : null;
    const pulse = active ? Math.max(0, 1 - (g.ms - g.flash[side])/220) : 0;
    lamps[side] = {approach, pulse, held:g.held.has(side)};
  }
  return {phase:g.phase, ms:g.ms, lamps, counts, score:g.score, best:g.best,
    combo:g.combo, hits:g.hits, need:g.level.need, duration:g.level.duration,
    total:g.level.notes.length, done:g.results.length, last, marks:g.results.map(r=>r.label)};
}
