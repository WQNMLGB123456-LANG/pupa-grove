# 相扑对局与结算

维护出招、发力姿势、接触修正、推进、训练场及回合记录。

## 维护文件

 - [arena.css](./arena.css)
 - [arena.js](./arena.js)

## 关联功能

[接触与抓地物理](../../src/contact/) · [小游戏调度与训练](../../src/trials/) · [物种动作与招式观摩](../../src/attack/) · [战斗特性触发](../../src/abilities/) · [卡面战力评估](../../src/rating/) · [三维相扑镜头](../../src/sumo/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs arena
```

生成的独立分包在 `dist/packages/arena.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/arena.zip)
