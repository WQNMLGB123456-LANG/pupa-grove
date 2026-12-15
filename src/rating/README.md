# 卡面战力评估

评估基础战力、训练和状态。比赛结果还会受到选招、场地和操作影响。

## 维护文件

 - [combat10.css](./combat10.css)
 - [combat10.js](./combat10.js)

## 关联功能

[个体卡片与卡册](../../src/deck/) · [相扑对局与结算](../../src/arena/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs rating
```

生成的独立分包在 `dist/packages/rating.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/rating.zip)
