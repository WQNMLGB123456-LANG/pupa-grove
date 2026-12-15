# 甲面纹理与光泽

根据甲壳部位、物种和羽化状态表现蜡层、结构色与绒面反射。

## 维护文件

 - [surface.js](./surface.js)

## 关联功能

[三维鞘翅与头胸](../../src/chitin/) · [三维光影](../../src/optics/) · [物种名录与基础数值](../../src/species/) · [成虫期体色与磨损](../../src/patina/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs surface
```

生成的独立分包在 `dist/packages/surface.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/surface.zip)
