# 野采地图与天气

负责六大场景调度、天气、稀有出现、选择个体及交互。场景脚本在同一野采作用域内运行。

## 维护文件

 - [catch.js](./catch.js)
 - [field.css](./field.css)
 - [field.js](./field.js)
 - [weather.js](./weather.js)

## 关联功能

[野采环境绘制](../../src/scenery/) · [稀有挑战与收服](../../src/capture/) · [找虫与放大观察](../../src/observe/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs field
```

生成的独立分包在 `dist/packages/field.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/field.zip)
