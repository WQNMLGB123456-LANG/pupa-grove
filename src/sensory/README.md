# 复眼与口器

按物种生成小眼、眼缘、刚毛和分节口须，驱动头部微小动作。

## 维护文件

 - [sensory.js](./sensory.js)

## 关联功能

[三维鞘翅与头胸](../../src/chitin/) · [物种名录与基础数值](../../src/species/) · [六足与触角骨架](../../src/limbs/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs sensory
```

生成的独立分包在 `dist/packages/sensory.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/sensory.zip)
