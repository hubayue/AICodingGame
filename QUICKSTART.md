# 快速开始指南

## 5 分钟上手修仙幸存者

### 1. 克隆项目

```bash
git clone <repository-url>
cd cultivation-survivor
```

### 2. 安装依赖（可选，仅用于测试）

```bash
npm install
```

### 3. 运行游戏

选择以下任一方式：

#### 方式 A: Python（推荐）

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000

#### 方式 B: Node.js

```bash
npx serve
```

然后访问显示的 URL

#### 方式 C: VS Code Live Server

1. 安装 Live Server 扩展
2. 右键 `index.html`
3. 选择 "Open with Live Server"

### 4. 开始游戏！

- 使用 **WASD** 或**方向键**移动
- 鼠标控制朝向
- 角色自动攻击
- 躲避敌人，生存尽可能长的时间！

## 游戏目标

- 击杀尽可能多的敌人
- 生存尽可能长的时间
- 挑战自己的最高记录

## 游戏机制

### 玩家
- 生命值：100
- 每秒自动发射一次灵气弹
- 受伤后有 0.5 秒无敌时间

### 敌人
- 会追击玩家
- 接触造成 5 点伤害
- 被击中会被击退

### 难度递增
- 游戏时间越长，敌人生成越快
- 30 秒后：生成速度提升
- 60 秒后：生成速度再次提升

## 开发

### 运行测试

```bash
npm test
```

### 查看测试覆盖率

```bash
npm run test:coverage
```

## 需要帮助？

- 查看 [README.md](README.md) 了解详细信息
- 查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解如何贡献
- 查看 `.kiro/specs/` 目录了解设计文档

## 常见问题

### Q: 游戏无法加载？
A: 确保使用 HTTP 服务器运行，不要直接打开 HTML 文件（会有跨域问题）

### Q: 如何修改游戏难度？
A: 编辑 `src/config.js` 文件中的配置参数

### Q: 如何添加新功能？
A: 查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解架构和开发流程

祝你游戏愉快！🎮
