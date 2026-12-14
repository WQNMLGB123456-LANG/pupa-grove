import { UIAbility } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { BusinessError } from '@kit.BasicServicesKit';

export default class EntryAbility extends UIAbility {
  onWindowStageCreate(stage: window.WindowStage): void {
    // Leave system bars, cutouts and gesture areas to the window manager.
    stage.getMainWindowSync().setWindowLayoutFullScreen(false).catch((error: BusinessError) => {
      console.warn('Window layout error: ' + error.code);
    });
    stage.loadContent('pages/Index').catch((error: BusinessError) => {
      console.error('Unable to open game page: ' + error.code);
    });
  }
}
