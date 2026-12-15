# 优势 · 封堵退路

管理金钳位置、目标变向和封堵时长。

## 维护文件

 - [block.css](./block.css)
 - [block.js](./block.js)

## 关联功能

[小游戏调度与训练](../../src/trials/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs block
```

生成的独立分包在 `dist/packages/block.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/block.zip)
