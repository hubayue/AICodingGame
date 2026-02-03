# Implementation Plan: 识海/心境场景 (MentalSeaScene)

## Phase 1: 准备工作 (Preparation)

- [x] **TASK-01**: 扩展境界数据结构
    - 修改 `src/data/realms.js`
    - 添加 `title`, `flavorText`, `colorHex`, `auraRings`, `auraRotate`, `stats` 字段
    - 验证: 数据格式正确，无语法错误

- [x] **TASK-02**: 创建场景入口
    - 在 `src/main.js` 注册新场景 `MentalSeaScene`
    - 在 `MainMenuScene` 添加"心境"按钮，点击跳转到 `MentalSeaScene`
    - 验证: 点击按钮能成功进入新场景

---

## Phase 2: 核心视觉 (Core Visuals)

- [x] **TASK-03**: 创建场景基础框架
    - 新建 `src/scenes/MentalSeaScene.js`
    - 实现 `constructor()`, `preload()`, `create()`, `update()` 基本结构
    - 依赖: TASK-02

- [x] **TASK-04**: 实现动态背景光点系统
    - 使用 Phaser 粒子系统创建漂浮蓝色光点
    - 配置: 200个粒子，随机方向缓慢移动，alpha 0.3-0.7
    - 依赖: TASK-03
    - 验证: 场景加载后能看到动态漂浮光点

- [x] **TASK-05**: 实现凡喵中心展示
    - 加载凡喵Sprite资源（使用现有 player sprite 或生成占位图）
    - 居中显示
    - 添加上下浮动 Tween 动画（±10px, 2秒周期）
    - 依赖: TASK-03
    - 验证: 凡喵居中显示并缓慢上下浮动

- [x] **TASK-06**: 实现聚灵阵光环系统
    - 创建 Graphics 对象
    - 根据 `realmData.auraRings` 绘制同心圆环
    - 根据 `realmData.auraRotate` 实现旋转动画
    - 添加阵纹装饰（三角形/线条）
    - 依赖: TASK-01, TASK-03
    - 验证: 光环颜色与境界对应，旋转动画正常

---

## Phase 3: 信息展示 (Information Display)

- [x] **TASK-07**: 实现境界信息面板
    - 显示当前境界名称（大字，发光描边）
    - 显示 `flavorText` 中二描述
    - 显示称号在凡喵上方
    - 依赖: TASK-01, TASK-05
    - 验证: 信息正确显示，字体样式符合主题

- [x] **TASK-08**: 实现属性对比表
    - 创建半透明背景面板
    - 显示表格: 境界、称号、凡心、喵法、灵动
    - 显示当前值和晋升后预估值（带↑标识）
    - 依赖: TASK-01
    - 验证: 表格正确显示所有属性，数值准确

- [x] **TASK-09**: 实现交互按钮组
    - "突破"按钮（居下方中央）
    - "返回"按钮（左上角）
    - 突破按钮根据灵石条件显示禁用状态
    - 依赖: TASK-03
    - 验证: 按钮点击响应正常，禁用状态正确

---

## Phase 4: 突破仪式 (Breakthrough Ritual)

- [x] **TASK-10**: 实现聚气阶段特效
    - 点击突破后，粒子快速向中心汇聚
    - 显示飘动文字："天地灵气疯狂涌入，经脉隐隐作痛..."
    - 持续约 2 秒
    - 依赖: TASK-04, TASK-09
    - 验证: 粒子汇聚效果明显，文字逐字显示

- [x] **TASK-11**: 实现破障阶段特效
    - 屏幕中央显示巨大的"悟"字
    - 使用 `camera.shake()` 实现屏幕震动
    - 实现屏幕黑白闪烁效果（overlay alpha 交替）
    - 持续约 1.5 秒
    - 依赖: TASK-10
    - 验证: 震动和闪烁效果协调，不会引起不适

- [x] **TASK-12**: 实现升华阶段特效
    - 使用 `camera.flash()` 全屏白光闪烁
    - 背景光点瞬间变为金色
    - 显示成功信息："恭喜道友！破茧成蝶，晋升【XX期】！"
    - 更新称号、光环、属性等所有UI
    - 依赖: TASK-11
    - 验证: 完整突破流程播放流畅，数据正确更新

---

## Phase 5: 集成与打磨 (Integration & Polish)

- [x] **TASK-13**: 场景切换集成
    - 确保从 `MainMenuScene` 可进入 `MentalSeaScene`
    - 确保从 `MentalSeaScene` 可返回 `MainMenuScene`
    - 测试多次来回切换无内存泄漏
    - 依赖: TASK-02, TASK-09
    - 验证: Devtools 无报错，内存稳定

- [x] **TASK-14**: 视觉一致性调整
    - 统一使用 `UITheme` 颜色和字体
    - 调整各元素 depth 确保层级正确
    - 微调动画时长和缓动曲线
    - 依赖: ALL
    - 验证: 视觉效果协调统一

- [x] **TASK-15**: 边界情况处理
    - 处理已达最高境界的情况（隐藏突破按钮，显示"境界圆满"）
    - 处理突破失败（灵石不足）的提示
    - 处理快速连续点击的防抖
    - 依赖: TASK-09, TASK-12
    - 验证: 所有边界情况均有合理反馈

---

## Verification Checklist (验证清单)

- [x] 进入识海场景动态背景正常显示
- [x] 凡喵打坐动画流畅
- [x] 聚灵阵根据境界正确显示
- [x] 境界信息和属性表数据准确
- [x] 突破仪式三阶段完整播放
- [x] 突破成功后所有UI正确更新
- [x] 返回按钮正常工作
- [x] 无控制台错误
- [x] 场景切换无内存泄漏
- [x] 所有文字中文显示

---

## 预估时间

| Phase | 预估时间 | 实际状态 |
|-------|----------|----------|
| Phase 1: 准备工作 | 30分钟 | ✅ 完成 |
| Phase 2: 核心视觉 | 2小时 | ✅ 完成 |
| Phase 3: 信息展示 | 1.5小时 | ✅ 完成 |
| Phase 4: 突破仪式 | 2小时 | ✅ 完成 |
| Phase 5: 集成打磨 | 1小时 | ✅ 完成 |
| **总计** | **约7小时** | **全部完成** |

