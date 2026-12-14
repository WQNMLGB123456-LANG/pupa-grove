# 图鉴与特性检索

管理物种图鉴、特性筛选、融合配方、族谱和色板。

## 维护文件

 - [guide.js](./guide.js)

## 关联功能

[物种名录与基础数值](../../src/species/) · [特性与融合](../../src/traits/) · [血统、斑纹与特别色](../../src/palette/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs guide
```

生成的独立分包在 `dist/packages/guide.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/guide.zip)
