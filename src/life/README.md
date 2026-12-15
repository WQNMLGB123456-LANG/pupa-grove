# 寿命与暮年繁育

负责寿命取值、老化、暮年配对和纪念记录。参数是游戏设定。

## 维护文件

 - [heritage.css](./heritage.css)
 - [heritage.js](./heritage.js)
 - [lifetimes.css](./lifetimes.css)
 - [lifetimes.js](./lifetimes.js)

## 关联功能

[时间流逝与自动巡箱](../../src/clock/) · [配对与繁育方案](../../src/breeding/) · [个体卡片与卡册](../../src/deck/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs life
```

生成的独立分包在 `dist/packages/life.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/life.zip)
