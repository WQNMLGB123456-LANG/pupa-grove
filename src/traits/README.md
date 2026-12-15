# 特性与融合

维护特性、融合配方、培育及经营相关效果。战斗触发和图鉴分别见相关模块。

## 维护文件

 - [traits.js](./traits.js)
 - [traits10.css](./traits10.css)
 - [traits10.js](./traits10.js)

## 关联功能

[战斗特性触发](../../src/abilities/) · [图鉴与特性检索](../../src/guide/) · [遗传与子代抽取](../../src/genetics/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs traits
```

生成的独立分包在 `dist/packages/traits.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/traits.zip)
