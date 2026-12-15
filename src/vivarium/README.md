# 三维饲育箱

自由环绕、射线拾取、掌中观察、特写和放回。

## 维护文件

 - [vivarium.css](./vivarium.css)
 - [vivarium.js](./vivarium.js)

## 关联功能

[立体栖地](../../src/grove/) · [三维鞘翅与头胸](../../src/chitin/) · [六足与触角骨架](../../src/limbs/) · [环绕与掌中控制](../../src/orbit/) · [立体活动路径](../../src/track/) · [三维光影](../../src/optics/) · [生态饲育箱](../../src/ecology/) · [成长相册与手拍](../../src/keepsake/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs vivarium
```

生成的独立分包在 `dist/packages/vivarium.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/vivarium.zip)
