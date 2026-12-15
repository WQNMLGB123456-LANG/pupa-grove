# 箱内栖息地与食物

绘制生态箱、林下环境与食物图层。调整图集时核对裁切区域。

## 维护文件

 - [habitat.js](./habitat.js)
 - [terrarium.js](./terrarium.js)

## 关联功能

[两组栖息地背景](../../assets/forest-art/) · [近看与活动姿态](../../src/scene/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs habitat
```

生成的独立分包在 `dist/packages/habitat.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/habitat.zip)
