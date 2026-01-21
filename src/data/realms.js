/**
 * 境界数据 - 完整版
 * 包含称号、属性、聚灵阵配置、中二描述
 */
export const realmsData = [
    {
        id: "qi_refining",
        name: "炼气期",
        title: "隔壁小花",
        multiplier: 1.0,
        cost: 0,
        description: "初入仙途，肉体凡胎。",
        flavorText: "你隐约能感受到鱼干中的灵气，毕竟你还只是一只普通的猫。",
        color: "#a8d8ea",
        colorHex: 0xa8d8ea,
        // 聚灵阵配置
        auraRings: 1,
        auraRotate: false,
        auraGlow: false,
        auraRays: 0,
        auraPulse: false,
        auraParticles: false,
        // 属性
        stats: {
            health: 100,
            damage: 10,
            speed: 200
        }
    },
    {
        id: "foundation",
        name: "筑基期",
        title: "筑基真喵",
        multiplier: 1.5,
        cost: 100,
        description: "铸就道基，法力精进。",
        flavorText: "你的爪刃已能划破虚空，小鱼干在你面前瑟瑟发抖。",
        color: "#3498db",
        colorHex: 0x3498db,
        auraRings: 2,
        auraRotate: true,
        auraGlow: false,
        auraRays: 0,
        auraPulse: false,
        auraParticles: false,
        stats: {
            health: 150,
            damage: 25,
            speed: 220
        }
    },
    {
        id: "golden_core",
        name: "金丹期",
        title: "金丹道喵",
        multiplier: 2.5,
        cost: 500,
        description: "金丹大成，寿元千载。",
        flavorText: "丹田中一颗璀璨金丹悬浮旋转，你开始思考：是时候建立自己的喵门了。",
        color: "#f1c40f",
        colorHex: 0xf1c40f,
        auraRings: 3,
        auraRotate: true,
        auraGlow: true,
        auraRays: 6,
        auraPulse: false,
        auraParticles: false,
        stats: {
            health: 250,
            damage: 50,
            speed: 250
        }
    },
    {
        id: "nascent_soul",
        name: "元婴期",
        title: "元婴天喵",
        multiplier: 4.0,
        cost: 2000,
        description: "碎丹成婴，神通广大。",
        flavorText: '神识化为"元神小猫"，即便肉身沉睡，灵体亦可神游太虚去偷吃天界贡品。',
        color: "#9b59b6",
        colorHex: 0x9b59b6,
        auraRings: 4,
        auraRotate: true,
        auraGlow: true,
        auraRays: 8,
        auraPulse: true,
        auraParticles: false,
        stats: {
            health: 400,
            damage: 100,
            speed: 300
        }
    },
    {
        id: "spirit_severing",
        name: "化神期",
        title: "化神圣喵",
        multiplier: 7.0,
        cost: 10000,
        description: "神念通天，翻江倒海。",
        flavorText: "超脱物外，身外化身。举手投足间可唤起万猫朝宗，只需一个眼神，便能震慑天地。",
        color: "#e74c3c",
        colorHex: 0xe74c3c,
        auraRings: 5,
        auraRotate: true,
        auraGlow: true,
        auraRays: 12,
        auraPulse: true,
        auraParticles: true,
        stats: {
            health: 700,
            damage: 200,
            speed: 400
        }
    }
];