# 页面骨架与全局主题

导航栏、弹窗容器、基础配色与响应式布局。修改时保留样式和脚本注入点。

## 维护文件

 - [base.html](./base.html)
 - [theme.css](./theme.css)
 - [upgrade.css](./upgrade.css)

## 关联功能

[导航与交互控件](../../src/ui/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs shell
```

生成的独立分包在 `dist/packages/shell.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v11.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v11.0.0/shell.zip)
