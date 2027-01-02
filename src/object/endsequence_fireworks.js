import { EndSequence } from './endsequence.js';

export class EndSequenceFireworks extends EndSequence {
    constructor(config) {
        super(config);
        this.elapsed = 0;
        this.nextBurst = 200;
        this.bursts = [];
        this.graphics = null;
    }

    starting() {
        this.elapsed = 0;
        this.nextBurst = 200;
        this.bursts = [];
        this.graphics = this.scene.add.graphics().setScrollFactor(0).setDepth(1001);
    }

    updateSequence(time, delta) {
        this.players.forEach((player, index) => {
            const id = player.id === undefined ? index : player.id;
            if (!this.isTuxStopped(id)) this.getController(id).press('jump');
        });

        this.elapsed += delta;
        if (this.elapsed >= this.nextBurst && this.elapsed < 7300) {
            const camera = this.scene.cameras.main;
            this.bursts.push({
                x: Math.random() * camera.width,
                y: Math.random() * camera.height / 2,
                color: (Math.floor(Math.random() * 256) << 16) | (Math.floor(Math.random() * 256) << 8),
                startedAt: this.elapsed
            });
            this.nextBurst = this.elapsed + 1000 + Math.random() * 500;
        }

        this.graphics.clear();
        this.bursts = this.bursts.filter(burst => {
            const age = this.elapsed - burst.startedAt;
            if (age >= 1300) return false;

            const progress = age / 1300;
            const radius = progress * 140;
            this.graphics.fillStyle(burst.color, 1 - progress);
            for (let i = 0; i < 45; i++) {
                const angle = i * Math.PI * 2 / 45;
                this.graphics.fillCircle(burst.x + Math.cos(angle) * radius, burst.y + Math.sin(angle) * radius, 3);
            }
            return true;
        });

        if (this.elapsed >= 7300) this.done = true;
    }

    stopping() {
        this.graphics.destroy();
        this.graphics = null;
        this.bursts = [];
    }
}
