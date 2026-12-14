# 导航与交互控件

维护面板、按钮、通知、全局刷新和饲育架入口。修改按钮后检查触屏及键盘操作。

## 维护文件

 - [ui.js](./ui.js)

## 关联功能

[页面骨架与全局主题](../../src/shell/) · [首页饲育室](../../src/room/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs ui
```

生成的独立分包在 `dist/packages/ui.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/ui.zip)
