# 三维角力动作

按接触轨迹驱动六足、角、颚、起落与出界动作。

## 维护文件

 - [wrestle.js](./wrestle.js)

## 关联功能

[接触与抓地物理](../../src/contact/) · [物种动作与招式观摩](../../src/attack/) · [六足与触角骨架](../../src/limbs/) · [三维鞘翅与头胸](../../src/chitin/) · [三维相扑镜头](../../src/sumo/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs wrestle
```

生成的独立分包在 `dist/packages/wrestle.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/wrestle.zip)
