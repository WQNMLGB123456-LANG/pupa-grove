# 三维相扑镜头

实战和观摩的光线、机位、特效、回看与兼容显示。

## 维护文件

 - [sumo.css](./sumo.css)
 - [sumo.js](./sumo.js)

## 关联功能

[接触与抓地物理](../../src/contact/) · [相扑对局与结算](../../src/arena/) · [三维擂台](../../src/ringart/) · [三维角力动作](../../src/wrestle/) · [三维光影](../../src/optics/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs sumo
```

生成的独立分包在 `dist/packages/sumo.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/sumo.zip)
