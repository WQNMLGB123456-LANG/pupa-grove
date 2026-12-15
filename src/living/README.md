# 自主活动与足迹

管理箱内的行走路线、转向、停留、取食与梳理，统一全景和近看的当前行为。

## 维护文件

 - [living.js](./living.js)

## 关联功能

[性格与生活习惯](../../src/habits/) · [首页饲育室](../../src/room/) · [成虫结构与关节](../../src/adult/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs living
```

生成的独立分包在 `dist/packages/living.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/living.zip)
