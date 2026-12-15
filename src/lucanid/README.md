# 锹甲体形与颚齿

各物种的颚弧、齿位和前胸轮廓。

## 维护文件

 - [lucanid.js](./lucanid.js)

## 关联功能

[三维鞘翅与头胸](../../src/chitin/) · [物种名录与基础数值](../../src/species/) · [六足与触角骨架](../../src/limbs/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs lucanid
```

生成的独立分包在 `dist/packages/lucanid.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/lucanid.zip)
