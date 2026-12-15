# Windows 安装器与启动器

此目录负责封装已生成的离线网页。请在完整仓库的 `platforms/windows/` 中维护它。若单独更新这个模块，将目录放回同一路径并重新构建即可。

## 生成安装包

使用 Windows PowerShell 5.1 或较新的 PowerShell，以及 Windows 上的 .NET Framework 4.x C# 编译器。先在仓库里生成 `dist/蛹·林间杯.html`，确认 `docs/试玩说明.txt` 与当前游戏版本相符。然后从仓库根目录运行

```powershell
& ./platforms/windows/build.ps1
```

成品写入 `dist/蛹·林间杯-v19-rc1-Windows安装.exe`。编译器、压缩资源和摘要清单所用的工作目录为 `dist/.build/windows/`。脚本会读取并解压安装包内的三个资源，分别与游戏网页、说明和启动器的 SHA-256 对照。构建过程不会安装游戏或修改快捷方式。

## 按需求寻找源码

| 要改的部分 | 入口 |
|---|---|
| 文件压缩、校验、编译选项和成品命名 | `build.ps1` |
| 安装界面、安装文件和更新流程 | `Setup.cs` |
| 启动游戏、卸载入口 | `Launcher.cs` |
| 版本、安装目录、浏览器查找、快捷方式和系统卸载记录 | `Shared.cs` |
| 图标绘制、可执行文件图标、程序清单 | `Beetle.cs`、`Pupa.ico`、`app.manifest` |

安装程序运行后将游戏放在当前用户的 `%LOCALAPPDATA%\Programs\PupaGrove-v19-rc1` 下。桌面和开始菜单的快捷方式为 `蛹·林间杯-v19-rc1.lnk`，系统卸载项显示为「蛹 · 林间杯 v19 RC1」。安装和卸载本版均保留 v11、v12、v13、v14、v15、v16 和 v17 的安装文件、快捷方式和卸载项。游戏进度由浏览器保存。更换浏览器或移动文件前，可在设置中导出存档备份。

游戏内容更新后，先重建桌面网页再封装。切换主版本时，同步检查 `Shared.cs`、`Setup.cs`、`app.manifest` 和 `build.ps1` 中的版本号与文件名。现有流程生成未签名的安装包。
