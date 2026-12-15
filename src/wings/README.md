# 饲育分室与摄影棚

维护分室筛选、摄影棚、陈列室与羽化对比入口。

## 维护文件

 - [wing.css](./wing.css)
 - [wing.js](./wing.js)

## 关联功能

[首页饲育室](../../src/room/) · [分室背景](../../assets/wing-art/) · [羽化对比](../../src/pair/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs wings
```

生成的独立分包在 `dist/packages/wings.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/wings.zip)
