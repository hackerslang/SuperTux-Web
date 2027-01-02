import { EndSequence } from './endsequence.js';

export class EndSequenceWalk extends EndSequence {
    constructor(config) {
        super(config);
        this.direction = config.direction === undefined ? 1 : config.direction;
        this.lastPositions = new Map();
        this.elapsed = 0;
    }

    starting() {
        this.elapsed = 0;
        this.lastPositions.clear();
    }

    updateSequence(time, delta) {
        this.players.forEach((player, index) => {
            const id = player.id === undefined ? index : player.id;
            const direction = player.endingDirection === undefined ? this.direction : player.endingDirection;
            if (!direction || this.isTuxStopped(id)) return;

            const controller = this.getController(id);
            controller.press(direction > 0 ? 'right' : 'left');
            const previousX = this.lastPositions.get(id);
            if (previousX !== undefined && Math.trunc(previousX) === Math.trunc(player.x)) {
                controller.press('jump');
            }
            this.lastPositions.set(id, player.x);
        });

        this.elapsed += delta;
        if (this.elapsed >= 7300) this.done = true;
    }
}
