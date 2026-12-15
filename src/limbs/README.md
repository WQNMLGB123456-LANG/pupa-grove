# 六足与触角骨架

交替支撑、节间运动、跗爪、触角和战斗足端定位。

## 维护文件

 - [limbs.js](./limbs.js)

## 关联功能

[三维鞘翅与头胸](../../src/chitin/) · [接触与抓地物理](../../src/contact/) · [立体活动路径](../../src/track/) · [三维角力动作](../../src/wrestle/) · [成虫期体色与磨损](../../src/patina/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs limbs
```

生成的独立分包在 `dist/packages/limbs.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/limbs.zip)
