export class FloatingTextManager {
    constructor(scene) {
        this.scene = scene;
        this.pool = [];
    }

    showText(x, y, text, color = '#ffffff', size = 20) {
        // 添加随机偏移，避免完全重叠
        const offsetX = (Math.random() - 0.5) * 40;
        const offsetY = (Math.random() - 0.5) * 20;
        const finalX = x + offsetX;
        const finalY = y + offsetY - 30; // 稍微高一点

        let textObj = this.pool.pop();
        
        if (!textObj) {
            textObj = this.scene.add.text(finalX, finalY, text, {
                fontFamily: 'Arial',
                fontSize: size + 'px',
                color: color,
                stroke: '#000000',
                strokeThickness: 3, // 加粗描边
                fontStyle: 'bold'
            }).setOrigin(0.5);
        } else {
            textObj.setText(text);
            textObj.setPosition(finalX, finalY);
            textObj.setFontSize(size + 'px');
            textObj.setColor(color);
            textObj.setStroke('#000000', 3);
            textObj.setFontStyle('bold');
            textObj.setScale(1); // 重置缩放
            textObj.setActive(true);
            textObj.setVisible(true);
            textObj.setAlpha(1);
        }
        
        // 确保在最上层
        textObj.setDepth(10000);

        // 如果是大字体（暴击），增加一个弹跳放大的动画
        if (parseInt(size) > 25) {
             this.scene.tweens.add({
                targets: textObj,
                scale: 1.5,
                duration: 150,
                yoyo: true,
                ease: 'Back.easeOut'
            });
        }

        // 飘升动画
        this.scene.tweens.add({
            targets: textObj,
            y: finalY - 60,
            alpha: 0,
            duration: 800,
            ease: 'Power1',
            onComplete: () => {
                textObj.setActive(false);
                textObj.setVisible(false);
                this.pool.push(textObj);
            }
        });
    }
}
