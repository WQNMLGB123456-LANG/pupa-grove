# 股票界面与交易

负责行情图、交易面板、买卖与持仓展示。

## 维护文件

 - [stocks.css](./stocks.css)
 - [stocks.js](./stocks.js)

## 关联功能

[股价与交易计算](../../src/exchange/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs stocks
```

生成的独立分包在 `dist/packages/stocks.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/stocks.zip)
