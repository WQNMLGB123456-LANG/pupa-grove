# 赛季与赛事事件

负责赛季进度、赛后奖励、日程及赛季事件。

## 维护文件

 - [league.js](./league.js)
 - [season.js](./season.js)

## 关联功能

[林间杯九站巡回赛](../../src/cup/) · [相扑对局与结算](../../src/arena/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs league
```

生成的独立分包在 `dist/packages/league.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/league.zip)
