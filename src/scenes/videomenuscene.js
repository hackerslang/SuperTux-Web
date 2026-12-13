import { CANVAS_WIDTH } from '../game.js';
import { MenuScene } from './menuscene.js';

export class VideoMenuScene extends MenuScene {
    constructor() {
        super({ key: 'VideoMenuScene' });
    }

    create() {
        super.create();

        const message = this.add.text(CANVAS_WIDTH / 2, 500, '', {
            fontFamily: 'SuperTux-Medium',
            fontSize: '20px',
            color: '#ffffff',
            stroke: '#1c1c2e',
            strokeThickness: 3
        }).setOrigin(0.5);

        const clearMessage = () => message.setText('');
        const onUnsupported = () => message.setText('Fullscreen is not supported.');
        const onFailed = error => {
            console.error('Unable to change fullscreen mode:', error);
            message.setText('Unable to change fullscreen mode.');
        };
        this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, clearMessage);
        this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, clearMessage);
        this.scale.on(Phaser.Scale.Events.FULLSCREEN_UNSUPPORTED, onUnsupported);
        this.scale.on(Phaser.Scale.Events.FULLSCREEN_FAILED, onFailed);
        this.events.once('shutdown', () => {
            this.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, clearMessage);
            this.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, clearMessage);
            this.scale.off(Phaser.Scale.Events.FULLSCREEN_UNSUPPORTED, onUnsupported);
            this.scale.off(Phaser.Scale.Events.FULLSCREEN_FAILED, onFailed);
        });
    }

    makeMenu() {
        this.createMenu([
            { caption: 'Toggle fullscreen', callBack: () => this.scale.toggleFullscreen() },
            { caption: 'Back', callBack: () => this.scene.start('SettingsMenuScene') }
        ], 'Video');
    }
}
