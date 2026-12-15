# 三维擂台

六种地貌、地台、植被与空中微粒。

## 维护文件

 - [ringart.js](./ringart.js)

## 关联功能

[骰子与六个赛场](../../src/venues/) · [三维相扑镜头](../../src/sumo/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs ringart
```

生成的独立分包在 `dist/packages/ringart.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/ringart.zip)
