// Loads SuperTux's tiles.strf for sectors that have a "catalogTileIds" table
// (local tile number -> official SuperTux tile id), such as exploration.json.
import { TileType } from './tile.js';

const CACHE_KEY = 'supertux-tiles';
const DEFAULT_STRF = './assets/images/tiles.strf';
const TILE_SIZE = 32;
const CELL_SIZE = TILE_SIZE + 2; // 1px extruded border against bleeding
const COLUMNS = 32;

const ATTRIBUTE_FLAGS = {
    solid: TileType.SOLID,
    unisolid: TileType.UNISOLID | TileType.SOLID,
    ice: TileType.ICE,
    water: TileType.WATER,
    hurts: TileType.HURTS,
    fire: TileType.FIRE,
    walljump: TileType.WALLJUMP
};

// Bonus block contents (the "data" of the tile) that the game can release
const BONUS_BLOCK_CODES = {
    1: 'bb-c',
    2: 'bb-ff'
};

// Returns nested arrays; strings are unquoted, other atoms stay as text
function parseSExpression(text) {
    const tokens = /;[^\n]*|"((?:\\.|[^"\\])*)"|[()]|[^\s()";]+/g;
    const stack = [[]];
    let match;

    while ((match = tokens.exec(text)) !== null) {
        const token = match[0];

        if (token[0] === ';') {
            continue;
        } else if (token === '(') {
            const list = [];
            stack[stack.length - 1].push(list);
            stack.push(list);
        } else if (token === ')') {
            stack.pop();
        } else {
            stack[stack.length - 1].push(match[1] !== undefined ? match[1].replace(/\\(.)/g, '$1') : token);
        }
    }

    return stack[0][0];
}

function toProperties(list) {
    const properties = {};

    for (const entry of list.slice(1)) {
        properties[entry[0]] = entry.slice(1);
    }

    return properties;
}

// An image is either "file.png" or (region "file.png" x y width height).
// Only the first frame of an animation is used.
function toSurface(images, offsetX, offsetY) {
    const image = images?.[0];

    if (typeof image === 'string') {
        return { file: image, x: offsetX, y: offsetY };
    }

    if (image?.[0] === 'region') {
        return { file: image[1], x: Number(image[2]) + offsetX, y: Number(image[3]) + offsetY };
    }

    return null;
}

// Returns the definitions of the wanted tile ids as a Map
export function parseTiles(text, wantedIds) {
    const root = parseSExpression(text);
    const tiles = new Map();

    if (root?.[0] !== 'supertux-tiles') {
        throw new Error('Not a SuperTux tiles file');
    }

    for (const entry of root.slice(1)) {
        if (entry[0] === 'tile') {
            const properties = toProperties(entry);
            const id = Number(properties.id[0]);
            if (!wantedIds.has(id)) continue;

            let attributes = 0;
            for (const [name, flag] of Object.entries(ATTRIBUTE_FLAGS)) {
                if (properties[name]?.[0] === '#t') attributes |= flag;
            }

            let data = Number(properties.data?.[0] ?? 0);
            const objectData = /\(data (\d+)\)/.exec(properties['object-data']?.[0] ?? '');
            if (objectData) data = Number(objectData[1]);
            if (properties['slope-type']) {
                data = Number(properties['slope-type'][0]);
                attributes |= TileType.SOLID | TileType.SLOPE;
            }

            tiles.set(id, {
                surface: toSurface(properties.images, 0, 0),
                attributes: attributes,
                data: data,
                objectName: properties['object-name']?.[0]
            });
        } else if (entry[0] === 'tiles') {
            const properties = toProperties(entry);
            const width = Number(properties.width[0]);

            properties.ids.forEach((value, i) => {
                const id = Number(value);
                if (!id || !wantedIds.has(id)) return;

                tiles.set(id, {
                    surface: toSurface(properties.images ?? properties.image,
                        TILE_SIZE * (i % width), TILE_SIZE * Math.floor(i / width)),
                    attributes: Number(properties.attributes?.[i] ?? 0),
                    data: Number(properties.datas?.[i] ?? 0)
                });
            });
        }
    }

    return tiles;
}

// The tilemap code that TilemapParser turns into a game object
function toObjectCode(tile) {
    switch (tile.objectName) {
        case 'coin':
            return 'c';
        case 'brick':
            return 'br';
        case 'bonusblock':
            if (!BONUS_BLOCK_CODES[tile.data]) {
                console.warn(`Bonus block contents ${tile.data} are not supported yet, using a coin`);
            }
            return BONUS_BLOCK_CODES[tile.data] ?? 'bb-c';
        default:
            return null;
    }
}

export class StrfTileset {
    static isUsedBy(sector) {
        return sector.sectorData.catalogTileIds !== undefined;
    }

    constructor(scene, sector) {
        this.scene = scene;
        this.sectorData = sector.sectorData;
        this.url = this.sectorData.tileset?.replace(/\.json$/, '.strf') ?? DEFAULT_STRF;
        this.basePath = this.url.substring(0, this.url.lastIndexOf('/') + 1);
        this.name = CACHE_KEY + '-' + sector.sectorData.key;
    }

    // Call from the scene's preload()
    preload() {
        const localIds = Object.keys(this.sectorData.catalogTileIds).map(Number);

        // Replaces the per-image tilesets of the sector file with a single one, filled in by create()
        this.tileset = {
            name: this.name,
            firstgid: 1,
            lastgid: Math.max(...localIds),
            margin: 1,
            spacing: 2,
            jsonUrl: null
        };
        this.sectorData.tilesets = [this.tileset];

        if (this.scene.cache.text.exists(CACHE_KEY)) {
            this.loadImages();
        } else {
            // Files added while the loader is running are loaded in the same batch
            this.scene.load.once('filecomplete-text-' + CACHE_KEY, () => this.loadImages());
            this.scene.load.text(CACHE_KEY, this.url);
        }
    }

    loadImages() {
        const catalog = this.sectorData.catalogTileIds;
        const tiles = parseTiles(this.scene.cache.text.get(CACHE_KEY), new Set(Object.values(catalog)));

        this.tiles = new Map(); // local tile number -> definition
        for (const [localId, id] of Object.entries(catalog)) {
            const tile = tiles.get(id);
            if (tile) {
                this.tiles.set(Number(localId), tile);
            } else {
                console.warn(`Tile ${id} is not defined in ${this.url}`);
            }
        }

        const files = new Set();
        for (const tile of this.tiles.values()) {
            // Object tiles are drawn by their game objects
            if (!toObjectCode(tile) && tile.surface) files.add(tile.surface.file);
        }

        for (const file of files) {
            const key = this.imageKey(file);
            if (!this.scene.textures.exists(key)) {
                this.scene.load.image(key, this.basePath + file);
            }
        }
    }

    imageKey(file) {
        return CACHE_KEY + ':' + file;
    }

    // Call from the scene's create(), before the tilemaps are built and parsed
    create() {
        if (!this.tiles) {
            throw new Error(`Could not load ${this.url}`);
        }

        this.createTexture();

        const count = this.tileset.lastgid;
        this.tileset.attributes = new Array(count).fill(0);
        this.tileset.datas = new Array(count).fill(0);
        for (const [localId, tile] of this.tiles) {
            this.tileset.attributes[localId - 1] = tile.attributes;
            this.tileset.datas[localId - 1] = tile.data;
        }

        this.replaceObjectTiles();
    }

    createTexture() {
        if (this.scene.textures.exists(this.name)) return;

        const rows = Math.ceil(this.tileset.lastgid / COLUMNS);
        const texture = this.scene.textures.createCanvas(this.name, COLUMNS * CELL_SIZE, rows * CELL_SIZE);
        const context = texture.getContext();

        for (const [localId, tile] of this.tiles) {
            if (toObjectCode(tile) || !tile.surface) continue;

            const key = this.imageKey(tile.surface.file);
            if (!this.scene.textures.exists(key)) {
                console.warn('Tile image not loaded:', this.basePath + tile.surface.file);
                continue;
            }

            const image = this.scene.textures.get(key).getSourceImage();
            const x = ((localId - 1) % COLUMNS) * CELL_SIZE;
            const y = Math.floor((localId - 1) / COLUMNS) * CELL_SIZE;

            // Source and target offsets of the left/top border, the tile and the right/bottom border
            const parts = [[0, 0, 1], [0, 1, TILE_SIZE], [TILE_SIZE - 1, TILE_SIZE + 1, 1]];
            for (const [sourceY, targetY, height] of parts) {
                for (const [sourceX, targetX, width] of parts) {
                    context.drawImage(image, tile.surface.x + sourceX, tile.surface.y + sourceY, width, height,
                        x + targetX, y + targetY, width, height);
                }
            }
        }

        texture.refresh();
    }

    replaceObjectTiles() {
        const codes = new Map();
        for (const [localId, tile] of this.tiles) {
            const code = toObjectCode(tile);
            if (code) codes.set(localId, code);
        }

        for (const tileMap of this.sectorData.tilemaps) {
            for (const row of tileMap.data) {
                for (let x = 0; x < row.length; x++) {
                    if (codes.has(row[x])) row[x] = codes.get(row[x]);
                }
            }
        }
    }
}
