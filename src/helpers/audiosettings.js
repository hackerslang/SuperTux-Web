export const audioSettings = {
    sounds: true,
    music: true,
    soundsVolume: 1,
    musicVolume: 1
};

const musicSounds = new WeakSet();
const effectVolumes = new WeakMap();

export function getMusicVolume() {
    return audioSettings.music ? audioSettings.musicVolume : 0;
}

export function registerMusic(sound) {
    musicSounds.add(sound);
}

export function setAudioSetting(soundManager, key, value) {
    audioSettings[key] = value;
    const music = key === 'music' || key === 'musicVolume';
    const volume = music ? getMusicVolume() : (audioSettings.sounds ? audioSettings.soundsVolume : 0);

    soundManager.getAll().forEach(sound => {
        if (!sound.pendingRemove && musicSounds.has(sound) === music) {
            sound.setVolume(volume * (music ? 1 : (effectVolumes.get(sound) ?? 1)));
        }
    });
}

export function playSoundEffect(scene, key, config = {}) {
    const volume = config.volume === undefined ? 1 : config.volume;
    const previousSounds = new Set(scene.sound.getAll());
    const played = scene.sound.play(key, {
        ...config,
        volume: volume * (audioSettings.sounds ? audioSettings.soundsVolume : 0)
    });
    scene.sound.getAll().forEach(sound => {
        if (!previousSounds.has(sound)) {
            effectVolumes.set(sound, volume);
        }
    });
    return played;
}
