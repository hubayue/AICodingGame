# 贡献指南

感谢你对修仙幸存者 MVP 项目的关注！

## 代码风格

### JavaScript 风格指南

- 使用 ES6+ 语法
- 使用 2 空格缩进
- 使用单引号字符串
- 类名使用 PascalCase
- 函数和变量名使用 camelCase
- 常量使用 UPPER_SNAKE_CASE

### 注释规范

- 所有类和公共方法必须有 JSDoc 注释
- 注释使用中文
- 复杂逻辑需要添加行内注释说明

### 文件组织

```
src/
├── config.js          # 游戏配置常量
├── main.js            # 游戏入口
├── entities/          # 游戏实体类
│   ├── Player.js
│   ├── Enemy.js
│   └── Projectile.js
├── managers/          # 游戏管理器类
│   ├── EnemyManager.js
│   ├── ProjectileManager.js
│   ├── CollisionManager.js
│   ├── UIManager.js
│   └── GameStateManager.js
└── scenes/            # Phaser 场景
    └── GameScene.js
```

## 开发流程

### 1. 设置开发环境

```bash
# 克隆仓库
git clone <repository-url>
cd cultivation-survivor

# 安装依赖
npm install
```

### 2. 运行游戏

```bash
# 使用 Python
python -m http.server 8000

# 或使用 Node.js
npx serve
```

### 3. 运行测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm test -- --coverage

# 监视模式
npm run test:watch
```

### 4. 提交代码

- 确保所有测试通过
- 遵循代码风格指南
- 编写清晰的提交信息

## 架构说明

### 实体类 (Entities)

实体类代表游戏中的具体对象：

- **Player**: 玩家角色，处理移动、攻击和受伤
- **Enemy**: 敌人单位，追击玩家
- **Projectile**: 弹幕，自动飞行并检测边界

### 管理器类 (Managers)

管理器类负责协调和管理多个实体：

- **EnemyManager**: 管理敌人生成和更新
- **ProjectileManager**: 管理弹幕创建和销毁
- **CollisionManager**: 处理所有碰撞检测
- **UIManager**: 管理 UI 显示和更新
- **GameStateManager**: 管理游戏状态（击杀数、时间等）

### 场景类 (Scenes)

- **GameScene**: 主游戏场景，整合所有系统

## 添加新功能

### 添加新实体

1. 在 `src/entities/` 创建新类
2. 继承或参考现有实体类的结构
3. 实现必要的方法：`constructor`, `update`, `destroy`
4. 在对应的管理器中集成

### 添加新管理器

1. 在 `src/managers/` 创建新类
2. 在 `GameScene` 中初始化
3. 在游戏循环中调用 `update` 方法

### 修改游戏配置

所有游戏常量都在 `src/config.js` 中定义，修改配置不需要改动代码逻辑。

## 测试

### 单元测试

- 测试文件命名：`*.test.js`
- 使用 Jest 测试框架
- 测试覆盖核心逻辑

### 属性测试

- 使用 fast-check 库
- 每个测试至少 100 次迭代
- 验证通用属性而非具体值

## 问题反馈

如果发现 bug 或有功能建议，请创建 Issue 并包含：

- 问题描述
- 复现步骤
- 预期行为
- 实际行为
- 环境信息（浏览器、操作系统等）

## 许可证

MIT License
