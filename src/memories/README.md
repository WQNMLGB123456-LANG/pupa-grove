# 生命履历

查看个体从入住、成长、繁育到比赛的真实记录，支持纪念个体。

## 维护文件

 - [memories.css](./memories.css)
 - [memories.js](./memories.js)

## 关联功能

[个体详情与血统](../../src/profile/) · [个体卡片与卡册](../../src/deck/) · [存档与设置](../../src/saves/) · [成长相册与手拍](../../src/keepsake/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs memories
```

生成的独立分包在 `dist/packages/memories.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/memories.zip)
