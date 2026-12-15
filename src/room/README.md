# 首页饲育室

绘制全景、箱位、实时成虫特写、摆放和纯观赏模式。主景取自晨光饲育室图。

## 维护文件

 - [studio.css](./studio.css)
 - [studio.js](./studio.js)

## 关联功能

[饲育房扩建与分页](../../src/rooms/) · [晨光饲育室背景](../../assets/room-art/) · [三维鞘翅与头胸](../../src/chitin/) · [六足与触角骨架](../../src/limbs/) · [三维光影](../../src/optics/) · [三维饲育箱](../../src/vivarium/) · [近看与活动姿态](../../src/scene/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs room
```

生成的独立分包在 `dist/packages/room.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/room.zip)
