# GobangAI 🎮 - 五子棋 AI 对战平台

一个融合 **C++ AI 引擎** + **Web 前端** + **云部署** 的综合项目，展示从底层算法到全栈部署的完整工程能力。

## 项目架构

```
GobangAI/
├── engine/                    # C++ 五子棋 AI 引擎
│   ├── include/
│   │   ├── board.h           # 棋盘逻辑(15×15)
│   │   ├── ai.h              # Minimax + Alpha-Beta 剪枝
│   │   └── evaluate.h        # 局面评估函数
│   ├── src/
│   │   ├── board.cpp         # 落子、胜负判定
│   │   ├── ai.cpp            # AI 搜索算法
│   │   ├── evaluate.cpp      # 棋型评分系统
│   │   └── main.cpp          # CLI 对战入口
│   └── CMakeLists.txt
├── web/                       # Web 前端 + 云部署
│   ├── frontend/             # 交互式棋盘 (Canvas)
│   └── cloudbase/            # CloudBase 云函数配置
├── .github/workflows/        # CI/CD
└── README.md
```

## 技术亮点

| 模块 | 技术点 | 难度 |
|------|--------|------|
| **C++ AI 引擎** | Minimax + Alpha-Beta 剪枝、棋型评分系统、走法排序优化 | ⭐⭐⭐ |
| **Web 界面** | Canvas 绘图、人机交互、异步请求 | ⭐⭐ |
| **云部署** | CloudBase 静态托管 + 云函数 | ⭐⭐ |
| **AI API 集成** | 调用大模型做棋局复盘分析 | ⭐⭐⭐ |
| **工程化** | CMake 构建、Git 工作流、CI/CD | ⭐⭐ |

## 快速开始

### C++ 引擎

```bash
cd engine
mkdir build && cd build
cmake ..
make
./gobang_cli
```

### Web 前端

直接在浏览器打开 `web/frontend/index.html` 即可对战。

## 项目规划

- [x] C++ 五子棋 AI 引擎核心
- [ ] Web 交互式棋盘界面
- [ ] CloudBase 云部署
- [ ] AI 大模型复盘功能
- [ ] 多难度等级
- [ ] 在线对战（可选）

## 目标

这个项目是作者为冲刺 AI 方向实习而打造的系列项目之一，展示从底层算法到工程部署的全栈能力。
