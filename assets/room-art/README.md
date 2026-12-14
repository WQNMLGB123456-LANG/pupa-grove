# 晨光饲育室背景

全景背景，编号 2。

## 维护文件

 - [晨光饲育室.png](./晨光饲育室.png)

## 关联功能

[首页饲育室](../../src/room/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs room-art
```

生成的独立分包在 `dist/packages/room-art.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/room-art.zip)
