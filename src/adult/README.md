# 成虫结构与关节

绘制鞘翅、复眼、角、颚、绒毛和六足。分层名称也由战斗和羽化使用。

## 维护文件

 - [adult.js](./adult.js)

## 关联功能

[甲壳与附肢材质](../../src/cuticle/) · [物种名录与基础数值](../../src/species/) · [物种动作与招式观摩](../../src/attack/) · [成长影像与羽化](../../src/emergence/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs adult
```

生成的独立分包在 `dist/packages/adult.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/adult.zip)
