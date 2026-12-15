# 立体栖地

林床、苔藓、树洞、攀爬木和溪潭水草。

## 维护文件

 - [grove.js](./grove.js)

## 关联功能

[立体活动路径](../../src/track/) · [三维光影](../../src/optics/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs grove
```

生成的独立分包在 `dist/packages/grove.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/grove.zip)
