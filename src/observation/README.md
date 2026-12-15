# 互动观察与记录

提供轻风、树荫、食物气味和树皮互动，并记录每只成虫第一次观察到的动作。

## 维护文件

 - [observation.css](./observation.css)
 - [observation.js](./observation.js)

## 关联功能

[自主活动与足迹](../../src/living/) · [生命履历](../../src/memories/) · [日常照料与环境](../../src/care/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs observation
```

生成的独立分包在 `dist/packages/observation.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/observation.zip)
