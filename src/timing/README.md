# 均势 · 双重交锋

管理往返白针、速度曲线、金区与绿区得分。

## 维护文件

 - [gauge.js](./gauge.js)
 - [rush.css](./rush.css)
 - [timing.inc](./timing.inc)

## 关联功能

[小游戏调度与训练](../../src/trials/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs timing
```

生成的独立分包在 `dist/packages/timing.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/timing.zip)
