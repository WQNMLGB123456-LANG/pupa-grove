# 雾竹谷 · 搭桥引虫

调整竹节旋转、路径与通关条件。

## 维护文件

 - [wildBamboo.js](./wildBamboo.js)

## 关联功能

[野采地图与天气](../../src/field/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs bamboo
```

生成的独立分包在 `dist/packages/bamboo.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/bamboo.zip)
