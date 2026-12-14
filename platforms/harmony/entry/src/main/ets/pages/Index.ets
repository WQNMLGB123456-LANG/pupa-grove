import { webview } from '@kit.ArkWeb';
import { common } from '@kit.AbilityKit';
import { BusinessError } from '@kit.BasicServicesKit';

// Reuse the game's cancel handling. It can dismiss the current rack operation
// without losing a capture that has not yet been moved into a box.
const BACK_SCRIPT: string = `
(() => {
  const box = document.getElementById('modal');
  if (box && box.open) {
    if (box.dispatchEvent(new Event('cancel', {cancelable: true}))) {
      if (typeof closeBox === 'function') closeBox();
      else box.close();
    }
    return 1;
  }
  if (typeof studio !== 'undefined' && studio.display()) {
    studio.exhibit();
    return 1;
  }
  return 0;
})()
`;

@Entry
@Component
struct Index {
  private controller: webview.WebviewController = new webview.WebviewController();
  private pageReady: boolean = false;
  private handlingBack: boolean = false;

  private moveToBackground(): void {
    const owner = this.getUIContext().getHostContext() as common.UIAbilityContext;
    if (owner) {
      owner.moveAbilityToBackground().catch((error: BusinessError) => {
        console.warn('Unable to background game: ' + error.code);
      });
    }
  }

  onBackPress(): boolean {
    if (!this.pageReady) {
      return false;
    }
    if (this.handlingBack) {
      return true;
    }
    this.handlingBack = true;
    this.controller.runJavaScript(BACK_SCRIPT).then((result: string) => {
      this.handlingBack = false;
      if (result !== '1') {
        this.moveToBackground();
      }
    }).catch((error: BusinessError) => {
      this.handlingBack = false;
      console.warn('Web page back action failed: ' + error.code);
      this.moveToBackground();
    });
    return true;
  }

  build() {
    Column() {
      Web({ src: $rawfile('index.html'), controller: this.controller })
        .width('100%')
        .height('100%')
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .fileAccess(false)
        .blockNetwork(true)
        .onPageBegin(() => {
          this.pageReady = false;
        })
        .onPageEnd(() => {
          this.pageReady = true;
        })
        .onOverrideUrlLoading((request: WebResourceRequest) => {
          const url = request.getRequestUrl().toLowerCase();
          return url.startsWith('https:') || url.startsWith('http:');
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor($r('app.color.launch_background'))
  }
}
