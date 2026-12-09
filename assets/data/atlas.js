export var atlasData = {
    "tux": {
        "image": "./assets/images/creatures/tux/atlas.png",
        "json": "./assets/images/creatures/tux/atlas.json",
        "animations": [
            {
                key: 'tux-float',
                frames: [
                    { key: 'swim_idle-0' },
                    { key: 'swim_idle-1' },
                    { key: 'swim_idle-2' },
                    { key: 'swim_idle-3' },
                    { key: 'swim_idle-1' },
                    { key: 'swim_idle-0' },
                    { key: 'swim_idle-4' },
                    { key: 'swim_idle-5' },
                    { key: 'swim_idle-6' },
                    { key: 'swim_idle-5' }
                ]
            },
            {
                key: 'tux-duck',
                caption: 'tux-duck-',
                start: 0,
                end: 4,
                frameRate: 60,
                repeat: 0
            },
            {
                key: 'tux-climb-hang',
                frames: [{ key: 'tux-climb-0' }],
                frameRate: 24
            },
            {
                key: 'tux-climb',
                caption: 'tux-climb-',
                start: 0,
                end: 7,
            },
            {
                key: 'tux-crawl',
                caption: 'tux-crawl-',
                start: 0,
                end: 7
            },
            {
                key: "tux-fall",
                frames: [{ key: 'tux-jump-2' }],
                frameRate: 24
            },
            {
                key: "tux-gameover",
                caption: 'tux-gameover-',
                start: 0,
                end: 3,
                frameRate: 20,
                repeat: -1
            },
            {
                key: 'tux-jump',
                caption: 'tux-jump-',
                start: 0,
                end: 2,
                frameRate: 24,
                repeat: 0
            },
            {
                key: 'tux-pushback-hurt',
                frames: [{ key: 'tux-jump-7' }],
                frameRate: 24
            },
            {
                key: 'tux-run',
                caption: 'tux-run-',
                start: 0,
                end: 7,
                frameRate: 12,
                repeat: -1
            },
            {
                key: 'tux-idle',
                frames: [
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-3' },
                    { key: 'tux-idle-4' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-5' },
                    { key: 'tux-idle-6' },
                    { key: 'tux-idle-7' },
                    { key: 'tux-idle-8' },
                    { key: 'tux-idle-6' },
                    { key: 'tux-idle-5' },
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-3' },
                    { key: 'tux-idle-4' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-5' },
                    { key: 'tux-idle-6' },
                    { key: 'tux-idle-7' },
                    { key: 'tux-idle-8' },
                    { key: 'tux-idle-6' },
                    { key: 'tux-idle-5' },
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-3' },
                    { key: 'tux-idle-4' },
                    { key: 'tux-idle-2' },
                    { key: 'tux-idle-1' },
                    { key: 'tux-idle-0' },
                    { key: 'tux-idle-5' },
                    { key: 'tux-idle-6' },
                    { key: 'tux-idle-7' },
                    { key: 'tux-idle-8' },
                    { key: 'tux-idle-5' } //584
                ],
                frameRate: 12,
                repeat: 0
            },
            {
                key: 'tux-scratch',
                caption: 'tux-scratch-',
                start: 0,
                end: 7,
                frameRate: 24,
                repeat: 0
            },
            {
                key: 'tux-skid',
                frames: [{ key: 'tux-skid-0' }],
                frameRate: 24
            },
            {
                key: 'tux-kick',
                caption: 'tux-kick-',
                start: 2,
                end: 5,
                frameRate: 12,
                repeat: 0
            },
            {
                key: 'tux-stand',
                frames: [{ key: 'stand-0' }],
                frameRate: 24
            },
            {
                key: 'tux-walk',
                caption: 'tux-walk-',
                start: 0,
                end: 7,
                frameRate: 12,
                repeat: -1
            },
            {
                key: 'tux-swim',
                caption: 'swim-',
                start: 0,
                end: 8,
                frameRate: 12,
                repeat: -1
            },
            {
                key: 'tux-float',
                frames: [
                    { key: 'swim_idle-0' },
                    { key: 'swim_idle-1' },
                    { key: 'swim_idle-2' },
                    { key: 'swim_idle-3' },
                    { key: 'swim_idle-1' },
                    { key: 'swim_idle-0' },
                    { key: 'swim_idle-4' },
                    { key: 'swim_idle-5' },
                    { key: 'swim_idle-6' },
                    { key: 'swim_idle-5' }
                ],
                frameRate: 24
            }
        ]
    },
    "ice-spikes": {
        "image": "./assets/images/objects/spikes/ice-spikes.png",
        "json": "./assets/images/objects/spikes/ice-spikes.json"
    }
}