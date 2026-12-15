# 成虫体型与角颚发育

按物种、性别、记录体长和颚型计算相对比例，供建模、六足和接触判定共用。

## 维护文件

 - [proportion.js](./proportion.js)

## 关联功能

[物种名录与基础数值](../../src/species/) · [三维鞘翅与头胸](../../src/chitin/) · [六足与触角骨架](../../src/limbs/) · [接触与抓地物理](../../src/contact/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs proportion
```

生成的独立分包在 `dist/packages/proportion.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/proportion.zip)
