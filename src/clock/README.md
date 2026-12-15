# 时间流逝与自动巡箱

管理自动推进、每日生长、暂停、离线恢复。测试离线重载和弹窗停时。

## 维护文件

 - [chronos.css](./chronos.css)
 - [chronos.js](./chronos.js)
 - [step.js](./step.js)

## 关联功能

[存档与设置](../../src/saves/) · [日常照料与环境](../../src/care/) · [寿命与暮年繁育](../../src/life/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs clock
```

生成的独立分包在 `dist/packages/clock.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/clock.zip)
