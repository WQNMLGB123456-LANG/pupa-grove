# 擂台足端支撑

根据场地起伏和对手的运动接触面调整前足负重、支点与反作用力。

## 维护文件

 - [foothold.js](./foothold.js)

## 关联功能

[六足与触角骨架](../../src/limbs/) · [接触与抓地物理](../../src/contact/) · [三维擂台](../../src/ringart/) · [三维角力动作](../../src/wrestle/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs foothold
```

生成的独立分包在 `dist/packages/foothold.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/foothold.zip)
