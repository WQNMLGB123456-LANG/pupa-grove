# 小游戏调度与训练

维护触发条件、训练难度、计时、输入和共用视图。双重交锋与闪身反制的局部判定在对应模块。

## 维护文件

 - [trials.js](./trials.js)

## 关联功能

[相扑对局与结算](../../src/arena/) · [均势 · 双重交锋](../../src/timing/) · [优势 · 封堵退路](../../src/block/) · [劣势 · 闪身反制](../../src/evade/) · [场边 · 挑角翻身](../../src/flick/) · [角力 · 爆发连打](../../src/press/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs trials
```

生成的独立分包在 `dist/packages/trials.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/trials.zip)
