# 手机离线网页与扫码工具

此目录包含手机网页适配和 Windows 局域网分享工具。鸿蒙 NEXT 手机通过浏览器打开网页。原生鸿蒙安装和签名不在本模块的构建范围内。

请在完整仓库的 `platforms/mobile/` 中维护本模块。单独更新时将文件放回该目录。先构建 `dist/蛹·林间杯.html`，再从仓库根目录选用下面的命令。

## 只生成手机网页

使用 Node.js 18 或更高版本，无需额外依赖。

```sh
node platforms/mobile/build.cjs
```

输出为 `dist/蛹·林间杯-v12-rc1-手机离线网页.html`。网页包含游戏和移动端资源，可在支持本地 HTML 脚本的浏览器中使用。

## 同时生成手机网页和扫码工具

使用 Node.js、Windows 上的 .NET Framework 4.x C# 编译器及 PowerShell 5.1 或更高版本。

```powershell
& ./platforms/mobile/compile.ps1
```

此命令自动调用 `build.cjs`，然后生成 `dist/蛹·林间杯-v12-rc1-手机扫码试玩.exe`。中间文件保存在 `dist/.build/mobile/`。脚本核对版本及嵌入网页和图标的 SHA-256，构建时不会启动分享服务。

使用扫码工具时，在电脑上运行未签名的 EXE，选择与手机连接相同可信局域网的网卡，手机扫码后在浏览器中打开。关闭窗口停止分享。手机和电脑分别存档，切换网址或浏览器前可在设置里导出备份。

## 按需求寻找源码

| 要改的部分 | 入口 |
|---|---|
| 合成手机网页、加载提示、启动时机 | `build.cjs` |
| 手机设置、文本备份和离线网页下载 | `mobile.js` |
| 加载画面、布局和触控样式 | `mobile.css` |
| 分享窗口与网卡选择 | `Window.cs` |
| 局域网请求、网页和图标资源 | `Share.cs` |
| 二维码生成 | `LocalQr.cs` |
| 版本、图标、程序清单和编译 | `Version.cs`、`Pupa.ico`、`icon.png`、`app.manifest`、`compile.ps1` |

`build.cjs` 在桌面网页中查找视口、标题、设置页和 `reservoir11.start` 等插入位置。桌面端改动这些位置时，需要一并更新脚本。找不到唯一匹配时，脚本会报错。更新主版本时，同时检查手机网页、窗口、程序集版本和命令里的成品文件名。
