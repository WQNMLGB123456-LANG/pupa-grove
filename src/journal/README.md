# 手记与发现记录

维护手记、物种发现与奖励。测试首次发现和再次查看。

## 维护文件

 - [discovery.js](./discovery.js)
 - [journal.js](./journal.js)

## 关联功能

[图鉴与特性检索](../../src/guide/) · [个体详情与血统](../../src/profile/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs journal
```

生成的独立分包在 `dist/packages/journal.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/journal.zip)
