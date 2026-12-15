# 物种名录与基础数值

依次定义初始种与扩展种。新增物种需补齐形态、专属技、可遇见区域和寿命。

## 维护文件

 - [extra.js](./extra.js)
 - [species.js](./species.js)
 - [starter.js](./starter.js)

## 关联功能

[血统、斑纹与特别色](../../src/palette/) · [寿命与暮年繁育](../../src/life/) · [野采地图与天气](../../src/field/) · [物种动作与招式观摩](../../src/attack/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs species
```

生成的独立分包在 `dist/packages/species.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/species.zip)
