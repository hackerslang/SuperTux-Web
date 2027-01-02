class SequenceController {
    constructor() {
        this.currentKeys = new Set();
        this.oldKeys = new Set();
    }

    update() {
        this.oldKeys = this.currentKeys;
        this.currentKeys = new Set();
    }

    press(key) {
        this.currentKeys.add(key);
    }

    hold(key) {
        return this.currentKeys.has(key);
    }

    pressed(key) {
        return this.hold(key) && !this.oldKeys.has(key);
    }

    released(key) {
        return !this.hold(key) && this.oldKeys.has(key);
    }

    isTouchscreen() {
        return false;
    }
}

// Update before the player, and use getController(id) for player input while running.
// The scene owns starting, stopping, and the transition after isDone().
export class EndSequence {
    constructor(config) {
        this.scene = config.scene;
        this.players = config.players || [this.scene.player];
        this.defaultPlayerId = this.players.length && this.players[0].id !== undefined ? this.players[0].id : 0;
        this.controllers = new Map();
        this.stoppedPlayers = new Set();
        this.running = false;
        this.done = false;
    }

    start() {
        if (this.running) return;

        this.running = true;
        this.done = false;
        this.stoppedPlayers.clear();
        this.controllers.clear();
        this.starting();
    }

    stop() {
        if (!this.running) return;

        this.running = false;
        this.done = true;
        for (const controller of this.controllers.values()) controller.update();
        this.stopping();
    }

    update(time, delta) {
        if (!this.running) return;

        for (const controller of this.controllers.values()) controller.update();
        this.updateSequence(time, delta);
    }

    stopTux(playerId = this.defaultPlayerId) {
        this.stoppedPlayers.add(playerId);
        const controller = this.controllers.get(playerId);
        if (controller) controller.update();
    }

    isTuxStopped(playerId = this.defaultPlayerId) {
        return this.stoppedPlayers.has(playerId);
    }

    isRunning() {
        return this.running;
    }

    isDone() {
        return this.done;
    }

    getController(playerId = this.defaultPlayerId) {
        if (!this.controllers.has(playerId)) {
            this.controllers.set(playerId, new SequenceController());
        }
        return this.controllers.get(playerId);
    }

    starting() {}

    updateSequence(time, delta) {}

    stopping() {}
}
