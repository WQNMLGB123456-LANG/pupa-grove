# 三维鞘翅与头胸

按性别、物种与基因生成体节、角颚和鞘翅，用日龄与场次呈现硬化和磨损。

## 维护文件

 - [chitin.js](./chitin.js)

## 关联功能

[物种名录与基础数值](../../src/species/) · [血统与返祖](../../src/pedigree/) · [犀金龟与有角花金龟](../../src/scarab/) · [锹甲体形与颚齿](../../src/lucanid/) · [花金龟与其他甲虫](../../src/coleoptera/) · [六足与触角骨架](../../src/limbs/) · [独角仙头角与胸角](../../src/horn/) · [成虫体型与角颚发育](../../src/proportion/) · [复眼与口器](../../src/sensory/) · [甲面纹理与光泽](../../src/surface/) · [成虫期体色与磨损](../../src/patina/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs chitin
```

生成的独立分包在 `dist/packages/chitin.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/chitin.zip)
