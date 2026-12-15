# 成长相册与手拍

保留入住、羽化、硬化、初赛与暮年时的状态，提供模型重现及手拍存取。

## 维护文件

 - [keepsake.css](./keepsake.css)
 - [keepsake.js](./keepsake.js)

## 关联功能

[成虫期体色与磨损](../../src/patina/) · [个体卡片与卡册](../../src/deck/) · [生命履历](../../src/memories/) · [三维鞘翅与头胸](../../src/chitin/) · [三维饲育箱](../../src/vivarium/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs keepsake
```

生成的独立分包在 `dist/packages/keepsake.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/keepsake.zip)
