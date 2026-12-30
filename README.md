# 烽火山河

**1931—1949 · 中文第一人称单人战役 · Windows x64**

从嫩江铁道到上海闸北，再到长江渡口，玩家以普通士兵、通信兵和船工的视角经历战事。除了攻防、巷战和突围，还要修复电话线、搬运弹药、护送伤员、登记船号、辨认信物，并把一封信送到对岸。

![八字桥、塔山村与海河一带的游戏实景](docs/streets.jpg)

## 试玩

[下载 Windows x64 完整版 · 792 MiB](https://github.com/Optimus-JTZ/fenghuo-shanhe/releases/download/v0.33.0/Fenghuo-Shanhe-0.33.0-win-x64.zip) · [版本与校验值](https://github.com/Optimus-JTZ/fenghuo-shanhe/releases/tag/v0.33.0) · [操作说明与制作记录](先读我.txt) · [许可及素材来源](THIRD_PARTY.md)

完整解压发行包，保持目录结构，运行 `烽火山河.exe`。启动后从「战役年表」选择战役。「继续」会接续已保存的进度，「从本章开始」会替换本战役检查点。

| 推荐入口 | 玩法 |
| --- | --- |
| 淞沪会战 · 四行仓库 | 穿越楼层和街垒，守住破口，掩护撤离 |
| 台儿庄 · 窑上来信 | 从砖窑走进街巷，经过药铺、救护院和运河闸口 |
| 衡阳 · 天上落下的花 | 收取空投，按物资记号核对去向 |
| 平津 · 两份回执 | 步行穿过金汤桥，把底册交给等在对岸的人 |
| 渡江 · 船名写在桨上 | 领缆绳、登木船，按灯号过江 |

WASD 移动，空格跳跃，鼠标左键射击、右键瞄准，R 装填，E 交互，Tab 查看地图，Esc 暂停，F3 显示性能数据。部分物件按画面上的方向提示操作。

本作采用虚构人物和任务串联历史背景，街道和建筑按游戏需要重建。当前为 0.33 开发版。密集交火时可能出现慢帧，尚未达到原生 1080p 全程稳定 60 FPS。

## 实机画面

<details>
<summary>古城巷战、码头与江上渡船</summary>

![台儿庄与渡江](docs/crossing.jpg)
</details>

<details>
<summary>稻田、街坊与战地救护</summary>

![罗店、长沙与山村](docs/courtyards.jpg)
![武汉、衡阳与山口](docs/depots.jpg)
</details>

<details>
<summary>折纸船与签字交班</summary>

![平津交互界面](docs/paper.jpg)
</details>

[查看八组同机位场景扩建前后对比](docs/comparison.jpg)

## 从源码构建

使用 Windows x64 和 Node.js 22.12 或更高版本。使用仓库自带的锁文件安装依赖。安装 Electron 和获取游戏素材需要网络，游戏运行时离线。

```powershell
git clone https://github.com/Optimus-JTZ/fenghuo-shanhe.git
cd fenghuo-shanhe
npm ci
npm test
npm run assets
npm run build
```

构建结果位于 `dist/Windows-x64/烽火山河.exe`。运行时需保留同目录其他文件。输出目录非空时构建脚本会停止，避免覆盖已有文件。

已有 0.33 正式版的开发者可以用以下任一命令替代 `npm run assets`，无需再次下载。把路径换成你的发行 ZIP 或已解压游戏中的 ASAR 文件。

```powershell
npm run assets -- "D:\Games\Fenghuo-Shanhe-0.33.0-win-x64.zip"
npm run assets -- "D:\Games\Windows-x64-v0.33\resources\app.asar"
```

资源脚本先验证 SHA-256，然后只取出清单列出的游戏素材。它不会启动下载的 EXE，也不会覆盖本地改动过的素材。若只需要查看和测试代码，运行到 `npm test` 即可。

## 项目结构

- `src/` 包含渲染、物理、人物、战役、界面和 Electron 主进程。
- `vendor/` 包含 Three.js、cannon-es 和第三方许可文件。
- `assets-manifest.json` 记录发行版 276 项运行资源的大小和 SHA-256。大文件随 Release 分发。
- `tools/` 包含 Blender 建模、场景检查和间接光照烘焙脚本。详见 [开发指南](docs/development.md)。

## 许可

项目原创代码以 [MIT](LICENSE) 许可发布。第三方代码、重定向动作数据、游戏美术、音频和剧情文本等另有适用条款，详见 [THIRD_PARTY.md](THIRD_PARTY.md)。
