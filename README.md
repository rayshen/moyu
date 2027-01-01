<p align="center">
  <img src="web/icon.png" width="84" height="84" alt="墨羽画板的小浣熊">
</p>
<h1 align="center">墨羽画板 · 森林画室</h1>
<p align="center">给 3～5 岁孩子的中文画板。用手指画彩虹，给恐龙涂色，跟着小浣熊描出第一只小猫。</p>
<p align="center">
  <a href="https://github.com/rayshen/moyu/releases/latest/download/Moyu.apk"><strong>下载安卓版</strong></a> ·
  <a href="https://github.com/rayshen/moyu/releases/latest/download/Moyu.html">离线网页版</a> ·
  <a href="https://github.com/rayshen/moyu/releases">版本与校验值</a> ·
  <a href="docs/guide.md">使用与开发指南</a>
</p>

![自由画界面，画纸上是小浣熊和一道彩虹，右侧是工具，底部是画笔和色盘](docs/screenshots/studio.png)

点左上角小浣熊的问号查看「关于」，网页版可在这里下载安卓版。点右上角「我的作品」左边的彩虹「引导」，跟着小浣熊试画彩虹和星星。

## 从第一笔到一幅画

| 跟着学 · 描线 | 跟着学 · 填色 |
| --- | --- |
| ![沿着起点和虚线描出小猫的脸](docs/screenshots/trace.png) | ![参考右侧示范给小猫填色](docs/screenshots/paint.png) |
| 跟着小铅笔沿虚线画，细节轻点即可。可以分几次描完，也可以点「帮我画」看示范。 | 绿圈提示下一块，星星标出推荐色。也可以选自己喜欢的颜色，画完继续加贴纸。 |
| **填色本 · 36 张画纸** | **魔法画 · 万花筒** |
| ![恐龙分类的六张彩色参考图](docs/screenshots/book.png) | ![彩虹笔画出的万花筒图案](docs/screenshots/magic.png) |
| 动物、植物、水果、交通工具、恐龙和生活用品各六张。轻点封闭区域填色，用画笔也能防止涂出边界。 | 一笔画出左右对称和万花筒图案，还可以用星星笔铺出一条星光小路。 |

**自由画** 支持蜡笔、水彩笔、荧光笔、毛笔和彩虹色。每支笔和橡皮、形状、贴纸独立记住大小。橡皮跟随手指移动，画错了可以撤销。

**作品留在本机**。无需登录。画板使用 IndexedDB 保存草稿和作品集，用本地存储记住工具大小和跟画进度。换设备、换网址、换浏览器或改用安卓应用不会自动同步。清除站点数据或卸载应用前，请先导出喜欢的作品。

## 选择使用方式

- **Android 10 及以上**：安装 [Moyu.apk](https://github.com/rayshen/moyu/releases/latest/download/Moyu.apk)，使用系统 WebView 离线运行，可将 PNG 保存到相册或下载目录。
- **电脑、平板和手机浏览器**：下载 [Moyu.html](https://github.com/rayshen/moyu/releases/latest/download/Moyu.html) 后用现代浏览器打开。对本地文件存储支持有限的浏览器，建议使用下面的本地服务并及时导出 PNG。
- **自己部署**：将 `web/` 放到静态托管服务即可，无需应用服务器或数据库。页面适配横竖屏和平板，折叠屏可在展开和折叠时调整画布。

## 本地运行

```sh
git clone https://github.com/rayshen/moyu.git
cd moyu
python3 -m http.server 3000 --directory web
```

打开 [localhost:3000](http://localhost:3000/)。静态页面使用原生 JavaScript、Canvas 和 SVG，不需要安装前端依赖。

| 目录 | 内容 |
| --- | --- |
| [web](web/) | 绘画引擎、36 张矢量图案、跟画课程和界面 |
| [android](android/) | 安卓 WebView 容器、图标和 MediaStore 图片导出 |
| [tools](tools/) | 打包、示范图绘制、自动化测试和截图工具 |

## 参与维护

欢迎通过 [Issues](https://github.com/rayshen/moyu/issues) 反馈问题或提交改进。请注明设备、系统版本、浏览器和复现步骤。涉及儿童的截图请先移除姓名、照片等个人信息。构建安卓包、补充图案和运行测试请参阅[开发指南](docs/guide.md)。

## 许可证

[MIT](LICENSE) · Copyright © 2027 rayshen
