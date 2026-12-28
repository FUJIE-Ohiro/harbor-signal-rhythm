// 按 brief.md 完成接口。可增加文件或辅助函数。
// delta 为有符号的整数毫秒，返回 '准'、'近' 或 '漏'。
export function grade(delta) {
  throw new Error('TODO 实现 grade');
}

export class Game {
  constructor(level) {
    this.level = level;
    this.phase = 'ready';
    this.ms = this.hits = this.score = this.combo = this.best = 0;
    this.log = [];
    this.results = [];
  }

  tick(wall) {
    // TODO 按单调时间推进固定步长，处理超时与结算。
  }

  input(kind, wall, side = '', repeat = false) {
    // TODO toggle / reset / hide / down / up，判定前先推进。
  }
}

export function view(g) {
  // TODO 补全题面约定的可观察表现，数组和对象须可序列化。
  return {phase:g.phase, ms:g.ms, hits:g.hits, score:g.score, combo:g.combo,
    best:g.best, done:g.results.length, counts:{准:0,近:0,漏:0},
    lamps:{L:{pulse:0,approach:null},R:{pulse:0,approach:null}}};
}
