# 参考成品｜信号灯校拍

在本目录使用 Node.js 24.x、npm 11 和桌面 Chrome（启用 WebGL 2）。首次安装需要 npm 官方仓库或完整缓存。无需全局安装引擎。请保留 .npmrc 和 package-lock.json。

```sh
npm ci
npm test
npm start
```

打开终端打印的本机地址，默认 http://127.0.0.1:4173/ 。结束用 Ctrl+C。同一端口一次仅启动一个工程，也可设置环境变量 PORT 为其他空闲端口。直接双击 HTML 无法加载模块及关卡。

推荐横屏键盘。空格开始、暂停、继续或结算后再来一局。也可点底部主按钮。← 和 → 分别对应青色左灯、橙色右灯，收拢到灯沿时按下，松开后方能再按。R 随时清场重开。切页后须手动继续。右上扬声器按钮可静音。准、近都能让船前进，收到至少 18 拍就能进港。

## 验证

- npm test 运行 test/run.js，不依赖浏览器。T1 复算判定，T2 检查双环、计时与成败，T3 比较重开前后的状态。失败看第一条 FAIL、预期和实际。test/cases.json 三列为相对毫秒、判定、得分。
- 在本机 Chrome 控制台执行 `readSignal()` 可取一份只读副本。state 是当前界面数据，inputs 含 wall、ms、kind 与按键动作，results 记录每拍偏差和原因。R 或重开清除记录，请在结算后、重开前取样。
- 可选的独立浏览器复验需把环境变量 CHROME_BIN 设为本机 Chrome 可执行文件的绝对路径。关闭其他高负载任务，在本目录执行以下命令，无需另开 npm start。

```sh
node test/browser.js live
node test/browser.js repeat
```

live 用 Chrome 调试协议发送键盘事件，使用真实游戏时钟。按关卡预约操作，检查进港、重开、真实标签切换、恢复及无输入失航，分析声音输出峰值。实时延迟因机器而异，不要求满分。repeat 仅在该测试页固定 performance.now，发送同样的两轮边界输入，比较相对判定、状态、主界面 DOM 和同环境的 PNG 数据。它不修改游戏代码。两种模式分别启动临时本地服务和新的无界面 Chrome，使用软件 WebGL，调试仅用于本机独立测试配置。只加载随题本机工程。截图与临时配置在 .qa 子目录，测试后关闭浏览器即可清理，勿提交该目录。未设置 CHROME_BIN 仍可正常游玩和执行 npm test。

## 结构

src/game.js 负责有效时间、判定与快照。src/input.js 绑定键盘和标签可见性。src/scene.js 用 PlayCanvas 的更新循环、正交相机、交互实体、两座材质独立的灯体及计分与结算节点。src/main.js 将快照映射到画面，src/harbor.js 生成背景，src/sound.js 通过 Web Audio 生成短音。public/level.json 为唯一目标序列。引擎及两个类型包独立安装，来源与许可见随题材料及各包的 LICENSE。
