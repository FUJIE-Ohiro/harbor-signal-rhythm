# 来源与使用范围

## 本题新作

以下内容均在本题开发过程中使用 AI 辅助编写或生成。正式授权交付后，在交付方有权许可的范围内，接收方可以复制、存储、拆分、标注、改写、加工这些本题新作，用于 AI 模型训练、测试、评测和衍生任务构建。此说明不改变下列第三方的许可证，不承诺排他权。

|内容|来源及复现方式|训练、评测、改写|
|---|---|---|
|题面、示例、规则、关卡、操作卡|为本题编写。public/level.json 用整数目标时刻和左右方向描述回信，未使用外部谱面。|均允许|
|起始版、参考版、服务与测试代码|本题新写的 HTML、CSS、JS 和 JSON，两个工程共用本题脚手架与公开测试。|均允许|
|港口、船、灯体和界面|src/harbor.js 用固定种子及 SVG 几何绘图。src/scene.js 用基础体与材质。图标以路径绘制，文字调用系统字体，未附字体文件。|均允许，字体软件不随附|
|按键声|src/sound.js 在输入时合成两种不同音高、声像与包络的短音。没有背景音乐、现成录音或音频文件。|均允许|
|验收材料|本题运行的游戏视口截帧、命令日志、改版记录和自测观察。|均允许|

## 外部依赖

依赖不并入本题新作授权。按锁文件从 npm 官方仓库独立安装。许可副本从对应版本安装包的 LICENSE 原样复制。使用、改写、再分发这些依赖时须分别遵守许可，保留声明和免责条款。建议训练集只采集上表的新作内容，将第三方软件和许可文本分开管理。

|软件|来源、用途及声明|原文|
|---|---|---|
|PlayCanvas 2.8.0|[npm 固定版本](https://www.npmjs.com/package/playcanvas/v/2.8.0) · [引擎项目](https://github.com/playcanvas/engine)。浏览器加载 build/playcanvas.min.js，版本头标记 dbce341，Copyright 2011-2025 PlayCanvas Ltd. All rights reserved. 包内 LICENSE 标注 Copyright (c) 2011-2024 PlayCanvas Ltd. 两处年份按原件保留。|[MIT](licenses/PlayCanvas.txt)|
|@types/webxr 0.5.24|[npm 固定版本](https://www.npmjs.com/package/@types/webxr/v/0.5.24)，引擎的类型依赖，Microsoft Corporation。|[MIT](licenses/webxr.txt)|
|@webgpu/types 0.1.74|[npm 固定版本](https://www.npmjs.com/package/@webgpu/types/v/0.1.74)，引擎的类型依赖，Copyright 2022 WebGPU Developers。|[BSD-3-Clause](licenses/webgpu.txt)|

锁文件还记录引擎可选的 canvas 分支。本题 .npmrc 省略可选包并关闭安装脚本。该分支无需安装，未打包或用于游戏。Node、npm 和 Chrome 是用户环境工具，未附程序。交付内容不含 node_modules、调试配置、外部素材、用户账号或生产数据。
