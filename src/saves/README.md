# 存档与设置

处理新局、旧档迁移、导入导出和大存档回退。保持 KEY 稳定，并同步检查手机端设置入口。

## 维护文件

 - [migrate.js](./migrate.js)
 - [reservoir.js](./reservoir.js)
 - [saves.js](./saves.js)

## 关联功能

[个体与世界状态](../../src/engine/) · [时间流逝与自动巡箱](../../src/clock/) · [手机网页与局域网扫码](../../platforms/mobile/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs saves
```

生成的独立分包在 `dist/packages/saves.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/saves.zip)
