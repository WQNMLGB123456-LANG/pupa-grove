# 甲虫物语 · 林间杯　鸿蒙 NEXT 试玩工程

在仓库根目录执行 `npm run harmony`，将当前版本的手机网页写入 `dist/HarmonyPupa/entry/src/main/resources/rawfile/index.html`。构建脚本只复制 `config/harmony.json` 列出的源码和图标，不会把电脑上的签名配置或旧网页打进包。

用 DevEco Studio 打开生成的工程，按自己的开发者账号和测试设备完成签名。已有工程要先另存，再重新生成。本次工程和网页版均为 v19，应用标识沿用 `com.pupagrove.forestcup`。本仓库未附调试证书、账号信息或签名 HAP。

仅想试玩时，可以从发布页选择手机版网页，或在 Windows 上运行扫码工具。
