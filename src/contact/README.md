# 接触与抓地物理

固定步长模拟角颚、六足摩擦、夹持与重心，供回合判定和慢放共用。

## 维护文件

 - [contact.js](./contact.js)

## 关联功能

[相扑对局与结算](../../src/arena/) · [三维角力动作](../../src/wrestle/) · [三维鞘翅与头胸](../../src/chitin/) · [六足与触角骨架](../../src/limbs/) · [擂台足端支撑](../../src/foothold/)

## 更新与测试

将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。

```sh
node tools/build.cjs
node tools/pack.cjs contact
```

生成的独立分包在 `dist/packages/contact.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。

[全部模块](../../docs/模块索引.md) · [下载 v19.0.0 独立分包](https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v19.0.0/contact.zip)
