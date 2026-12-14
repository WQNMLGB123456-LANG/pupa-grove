# 血统、斑纹与特别色

提供家纹、特别色、品种外形映射与野生个体的体形范围。

## 维护文件

 - [nature.js](./nature.js)
 - [palette.js](./palette.js)

## 关联功能

[物种名录与基础数值](../../src/species/) · [成虫结构与关节](../../src/adult/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs palette
```

生成的独立分包在 `dist/packages/palette.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/palette.zip)
