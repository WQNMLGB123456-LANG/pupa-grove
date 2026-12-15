# 独角仙头角与胸角

沿分叉骨架生成连续曲面，独立连接头胸。

## 维护文件

 - [horn.js](./horn.js)

## 关联功能

[三维鞘翅与头胸](../../src/chitin/) · [离线三维引擎](../../assets/three/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs horn
```

生成的独立分包在 `dist/packages/horn.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/horn.zip)
