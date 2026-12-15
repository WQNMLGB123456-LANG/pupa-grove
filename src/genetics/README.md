# 遗传与子代抽取

计算配对条件、亲本性状、基因概率和特性遗传。核对同窝差异及旧档读取。

## 维护文件

 - [genes.js](./genes.js)
 - [inherit.js](./inherit.js)

## 关联功能

[特性与融合](../../src/traits/) · [配对与繁育方案](../../src/breeding/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs genetics
```

生成的独立分包在 `dist/packages/genetics.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/genetics.zip)
