# 找虫与放大观察

场景内寻找目标、观察花色与体形。核对缩放和触屏坐标。

## 维护文件

 - [observe.css](./observe.css)
 - [observe.js](./observe.js)

## 关联功能

[野采地图与天气](../../src/field/) · [成虫结构与关节](../../src/adult/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs observe
```

生成的独立分包在 `dist/packages/observe.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/observe.zip)
