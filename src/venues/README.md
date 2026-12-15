# 骰子与六个赛场

负责掷骰动画、场地画面、加成及减益。

## 维护文件

 - [venues.css](./venues.css)
 - [venues.js](./venues.js)

## 关联功能

[相扑对局与结算](../../src/arena/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs venues
```

生成的独立分包在 `dist/packages/venues.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/venues.zip)
