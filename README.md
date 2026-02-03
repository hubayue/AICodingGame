# 凡喵修仙传 (Fan Miao Xiu Xian Zhuan)

> 🚀 **GitHub 仓库地址**：[https://github.com/hubayue/AICodingGame](https://github.com/hubayue/AICodingGame)

一款基于 **AICoding（全 AI 编程）** 开发范式打造的 Roguelike 修仙生存射击游戏 Demo。本项目旨在探索和验证在不手动编写一行代码的前提下，利用 AI 工具链快速构建游戏原型的可行性。

## 🚀 项目核心研究
本项目不仅是一个游戏 Demo，更是一次对 AI 协作开发模式的深度实验。
*   **详细阶段性总结**：请参阅 [AICODING_RESEARCH_SUMMARY.md](AICODING_RESEARCH_SUMMARY.md) 了解研究目标、工作流复盘、AI Skill 定义及核心挑战。
*   **架构设计**：请参阅 [ARCHITECTURE.md](ARCHITECTURE.md) 查看最新的模块化架构与数据流设计。

## 🎮 游戏特性
*   **修仙割草**：玩家控制灵猫在无尽地图中生存，自动释放五行技能攻击敌人。
*   **肉鸽进化**：通过战斗升级，在随机天赋中构建自己的修仙流派（金、火、木、融合技等）。
*   **境界系统**：实现从“炼气”到“化神”的局外成长，通过境界突破提升全局战力。
*   **Boss 挑战**：遭遇具有复杂 AI 与 Spine 动画表现的青龙 Boss。
*   **视觉表现**：集成 Spine 骨骼动画，利用程序化粒子特效实现灵力交互感。

## 🛠 技术栈
*   **游戏引擎**: Phaser 3 (JavaScript)
*   **AI 开发环境**: Trae IDE
*   **视觉验证**: Google Antigravity (视觉反馈闭环)
*   **资产管线**: Spine (动画), Python (自动化脚本), Google BananaPro (UI/背景)
*   **开发方法论**: Kiro Spec 模式 (Requirements, Design, Tasks)

## 🏃 运行指南
由于使用了 ES6 模块，需要通过 HTTP 服务器运行：

1.  **Python**: `python -m http.server 8000`
2.  **Node.js**: `npx serve`
3.  **VS Code**: 使用 Live Server 扩展。

访问 `http://localhost:8000` 即可开始游戏。

## 🕹 游戏控制
*   **WASD / 方向键**: 移动角色
*   **空格 / Shift**: 冲刺 (Dash)
*   **鼠标**: 控制朝向与攻击指向
*   **自动攻击**: 角色会自动释放已学习的技能

## 📂 归档说明
历史开发规格文档与任务日志已移至 `docs/archive/` 目录进行统一管理：
*   `docs/archive/specs/`: 历史迭代的需求与设计文档。
*   `docs/archive/task_logs/`: 开发过程中的任务修复记录与 AI 交互日志。

---
*本项目由 AICoding 驱动，全程未手动编写一行代码。*
