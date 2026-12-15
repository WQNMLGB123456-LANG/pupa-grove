# 三维光影

材质反射、接触阴影、水面与土粒。

## 维护文件

 - [optics.js](./optics.js)

## 关联功能

[离线三维引擎](../../assets/three/) · [立体栖地](../../src/grove/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs optics
```

生成的独立分包在 `dist/packages/optics.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/optics.zip)
