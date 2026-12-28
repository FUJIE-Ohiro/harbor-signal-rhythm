# 起始工程｜信号灯校拍

在本目录使用 Node.js 24.x、npm 11 和桌面 Chrome（启用 WebGL 2）。首次安装需要 npm 官方仓库或完整缓存。无需全局安装引擎。请保留 .npmrc 和 package-lock.json。

```sh
npm ci
npm test
npm start
```

打开终端打印的本机地址，默认 http://127.0.0.1:4173/ 。结束用 Ctrl+C。同一端口一次仅启动一个工程，也可设置环境变量 PORT 为其他空闲端口。直接双击 HTML 无法加载模块及关卡。

本工程提供 PlayCanvas 2.8.0 场景、两灯、关卡、输入事件与公开测试。启动后右侧显示最近一次操作和单调时刻。开始按钮有意禁用。npm test 仅检查起始契约。运行 `npm run assess` 可看到首个未实现项。在原始工程中它应报告 T1 的 −91 ms 预期为漏，实际为 TODO，退出码 1。完成后须通过同一套验收，并将 npm test 指向完整测试或同时执行两套。

## 编程接口

- public/level.json 提供全部 24 个目标。按题面补全 src/game.js 与 src/main.js。src/input.js 发出 action 事件，参数依次为 kind、wall、side、repeat。wall 是 performance.now() 的毫秒值，测试可能从非零起点开始。toggle 对应空格，reset 对应 R，hide 对应失焦或隐藏，down、up 携带 L 或 R，mute 交给声音层。不要让 OS 连发消耗下一拍。
- 导出 grade(delta)、Game、view(game)。new Game(level) 处于 ready。input(kind,wall,side='',repeat=false) 和 tick(wall) 同步更新。phase 取 ready、play、pause、win、lose。保留 ms、score、combo、best、hits、held（Set）、log（开局含一条开始记录）、results。results 按目标顺序记录 i（从零起）、side、ms、delta、label 和 why（同侧、错侧、超时）。超时的 delta 为 91。重放比较时，results 只存相对时间。
- view 返回普通快照，至少包含 phase、ms、hits、score、combo、best、done、counts 和 lamps。done 是已判拍数，counts 用准、近、漏作键。lamps.L 和 lamps.R 各有 pulse（按下 1，平时 0）、approach（无提示时 null，收缩至 0，越小越接近目标）和 held。5110 ms 时两侧都应开始收缩，右侧更近。view 须如实呈现界面，不能包含绝对墙钟。
- src/scene.js 已接好实体与材质，src/harbor.js 生成港口。为主界面补上倒计时、光圈、反馈音、暂停、结算和重开。测试不会代替 Chrome 试玩。可保留 readSignal() 做只读检查。
- test/cases.json 是 [偏差, 判定, 分数]。test/run.js 是完整公开验收。不要改动判分器和关卡。若增加模块，记得更新 server.js 的本机文件白名单。

第三方依赖按各自许可使用。版本见锁文件，安装后的原文位于 node_modules 内各包的 LICENSE，随题附有 licenses 副本。
