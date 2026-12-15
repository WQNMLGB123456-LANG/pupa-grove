# 离线三维引擎

经 npm 校验的原版 Three.js r160 与 MIT 许可。

## 维护文件

 - [LICENSE](./LICENSE)
 - [three.min.js](./three.min.js)

## 关联功能

[三维饲育箱](../../src/vivarium/) · [三维光影](../../src/optics/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs three
```

生成的独立分包在 `dist/packages/three.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/three.zip)
