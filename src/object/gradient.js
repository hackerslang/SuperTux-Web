// Port of SuperTux's src/object/gradient.cpp.
// Colors are [r, g, b, a] arrays with components between 0 and 1. Fade times are in milliseconds.
export var GradientDirection = {
    VERTICAL: 'vertical',
    HORIZONTAL: 'horizontal',
    VERTICAL_SECTOR: 'vertical_sector',
    HORIZONTAL_SECTOR: 'horizontal_sector'
};

const DEFAULT_TOP = [0.5, 0.7, 1, 1];
const DEFAULT_BOTTOM = [1, 1, 1, 1];
const DEFAULT_DEPTH = -300;
const RESOLUTION = 256;

function toColor(color, fallback) {
    const source = Array.isArray(color) ? color : fallback;

    return [0, 1, 2, 3].map(i => Phaser.Math.Clamp(source[i] ?? 1, 0, 1));
}

function hexToColor(value) {
    const color = Number(value);

    return [((color >> 16) & 255) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255, 1];
}

function toCss(color) {
    const [r, g, b] = color.map(component => Math.round(component * 255));

    return `rgba(${r}, ${g}, ${b}, ${color[3]})`;
}

export class Gradient {
    // Creates every gradient defined in a sector file such as exploration.json.
    static createFromSector(scene, sector) {
        const data = sector.sectorData;
        let gradients = data.gradients ?? [];

        // Older sector files have a single { topcolor, bottomcolor } object
        if (!data.gradients && data.gradient) {
            gradients = [{
                top_color: hexToColor(data.gradient.topcolor),
                bottom_color: hexToColor(data.gradient.bottomcolor)
            }];
        }

        return gradients.map(gradient => new Gradient({ scene: scene, sector: sector, data: gradient }));
    }

    constructor(config) {
        const data = config.data ?? {};

        this.scene = config.scene;
        this.sector = config.sector ?? this.scene.sector;
        this.camera = config.camera ?? this.scene.cameras.main;
        this.topColor = toColor(data.top_color, DEFAULT_TOP);
        this.bottomColor = toColor(data.bottom_color, DEFAULT_BOTTOM);
        this.depth = data['z-pos'] ?? data.zpos ?? DEFAULT_DEPTH;
        this.fade = null;
        this.destroyed = false;

        this.key = 'gradient-' + Phaser.Utils.String.UUID();
        this.texture = this.scene.textures.createCanvas(this.key, 1, RESOLUTION);
        this.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);

        const blendModes = { add: Phaser.BlendModes.ADD, mod: Phaser.BlendModes.MULTIPLY };
        this.image = this.scene.add.image(0, 0, this.key)
            .setOrigin(0, 0)
            .setDepth(this.depth)
            .setBlendMode(blendModes[data.blend] ?? Phaser.BlendModes.NORMAL);

        this.setDirection(data.direction ?? GradientDirection.VERTICAL);

        this.scene.events.on('postupdate', this.update, this);
        this.scene.events.once('shutdown', this.destroy, this);
    }

    isHorizontal() {
        return this.direction === GradientDirection.HORIZONTAL ||
            this.direction === GradientDirection.HORIZONTAL_SECTOR;
    }

    coversSector() {
        return this.direction === GradientDirection.VERTICAL_SECTOR ||
            this.direction === GradientDirection.HORIZONTAL_SECTOR;
    }

    getDirection() {
        return this.direction;
    }

    setDirection(direction) {
        if (!Object.values(GradientDirection).includes(direction)) {
            console.warn(`Invalid direction for gradient "${direction}"`);
            direction = GradientDirection.VERTICAL;
        }

        this.direction = direction;
        this.texture.setSize(this.isHorizontal() ? RESOLUTION : 1, this.isHorizontal() ? 1 : RESOLUTION);
        this.image.setTexture(this.key);
        this.redraw();
        this.layout();
    }

    redraw() {
        const context = this.texture.getContext();
        const width = this.texture.width;
        const height = this.texture.height;
        const fill = this.isHorizontal()
            ? context.createLinearGradient(0, 0, width, 0)
            : context.createLinearGradient(0, 0, 0, height);

        fill.addColorStop(0, toCss(this.topColor));
        fill.addColorStop(1, toCss(this.bottomColor));
        context.clearRect(0, 0, width, height);
        context.fillStyle = fill;
        context.fillRect(0, 0, width, height);
        this.texture.refresh();
    }

    layout() {
        if (this.coversSector()) {
            this.image.setScrollFactor(1)
                .setPosition(0, 0)
                .setDisplaySize(this.sector.sectorWidth, this.sector.sectorHeight);
            return;
        }

        const camera = this.camera;
        const width = camera.width / camera.zoomX;
        const height = camera.height / camera.zoomY;

        this.image.setScrollFactor(0)
            .setPosition((camera.width - width) / 2, (camera.height - height) / 2)
            .setDisplaySize(width, height);
    }

    update(time, delta) {
        if (this.destroyed) {
            return;
        }

        if (this.fade) {
            this.fade.elapsed = Math.min(this.fade.elapsed + delta, this.fade.duration);
            const progress = this.fade.elapsed / this.fade.duration;
            const mix = (from, to) => from.map((component, i) => component + (to[i] - component) * progress);

            this.topColor = mix(this.fade.fromTop, this.fade.toTop);
            this.bottomColor = mix(this.fade.fromBottom, this.fade.toBottom);
            if (progress === 1) {
                this.fade = null;
            }
            this.redraw();
        }

        this.layout();
    }

    setGradient(top, bottom) {
        this.fade = null;
        this.topColor = toColor(top, this.topColor);
        this.bottomColor = toColor(bottom, this.bottomColor);
        this.redraw();
    }

    fadeGradient(top, bottom, time) {
        if (time <= 0) {
            this.setGradient(top, bottom);
            return;
        }

        this.fade = {
            fromTop: this.topColor,
            fromBottom: this.bottomColor,
            toTop: toColor(top, this.topColor),
            toBottom: toColor(bottom, this.bottomColor),
            duration: time,
            elapsed: 0
        };
    }

    setColor1(color) {
        this.setGradient(color, this.bottomColor);
    }

    setColor2(color) {
        this.setGradient(this.topColor, color);
    }

    fadeColor1(color, time) {
        this.fadeGradient(color, this.fade?.toBottom ?? this.bottomColor, time);
    }

    fadeColor2(color, time) {
        this.fadeGradient(this.fade?.toTop ?? this.topColor, color, time);
    }

    swapColors() {
        this.setGradient(this.bottomColor, this.topColor);
    }

    // Called when the level is turned upside down
    flip() {
        if (!this.isHorizontal()) {
            this.swapColors();
        }
    }

    destroy() {
        if (this.destroyed) {
            return;
        }

        this.destroyed = true;
        this.scene.events.off('postupdate', this.update, this);
        this.scene.events.off('shutdown', this.destroy, this);
        this.image.destroy();
        this.scene.textures.remove(this.key);
    }
}
