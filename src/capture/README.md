# 稀有挑战与收服

负责稀有甲虫出战、获胜后的保留和带回饲育室。此文件注入野采的局部作用域。

## 维护文件

 - [capture.js](./capture.js)

## 关联功能

[野采地图与天气](../../src/field/) · [相扑对局与结算](../../src/arena/) · [饲育房扩建与分页](../../src/rooms/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs capture
```

生成的独立分包在 `dist/packages/capture.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/capture.zip)
