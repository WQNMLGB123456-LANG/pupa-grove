# 熟悉与互动记忆

每日相处、熟悉程度、个体偏好和受扰反应。

## 维护文件

 - [bond.css](./bond.css)
 - [bond.js](./bond.js)

## 关联功能

[性格与生活习惯](../../src/habits/) · [自主活动与足迹](../../src/living/) · [生命履历](../../src/memories/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs bond
```

生成的独立分包在 `dist/packages/bond.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/bond.zip)
