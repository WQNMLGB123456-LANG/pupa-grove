# 甲壳与附肢材质

计算甲壳光泽、微小表面纹理和附肢质感。检查不同倍率的表现。

## 维护文件

 - [cuticle.js](./cuticle.js)

## 关联功能

[成虫结构与关节](../../src/adult/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs cuticle
```

生成的独立分包在 `dist/packages/cuticle.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/cuticle.zip)
