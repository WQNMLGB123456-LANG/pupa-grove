# 个体卡片与卡册

负责个体卡正反面、战力显示、收藏排序和导出。

## 维护文件

 - [specimenDeck.css](./specimenDeck.css)
 - [specimenDeck.js](./specimenDeck.js)

## 关联功能

[卡面战力评估](../../src/rating/) · [个体详情与血统](../../src/profile/) · [成长相册与手拍](../../src/keepsake/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs deck
```

生成的独立分包在 `dist/packages/deck.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/deck.zip)
