# 圣诞贺卡网页（GitHub Pages）

雪夜圣诞树与拆礼物读信的静态贺卡站点。每年贺卡独立存放于 `christmas/<年份>/`，全部资源使用相对路径并按年自包含，新增下一年贺卡时不会影响往年邮件链接。

## 目录结构

```text
christmas-card/
├── index.html                    # 根路径自动跳转至 ./christmas/2026/
├── .nojekyll                     # 禁用 GitHub Pages Jekyll 处理
├── .github/workflows/pages.yml   # 推送 main 分支自动部署 GitHub Pages
├── scripts/new-year.ps1          # 复制模板创建新一年独立贺卡（不改动往年）
└── christmas/
    ├── index.html                # /christmas/ 自动跳转至 ./2026/
    └── 2026/                     # 2026 年独立完整快照
        ├── index.html            # 页面结构与雪夜圣诞树 SVG
        ├── config.js             # 称呼、祝福正文、署名、日期与音频配置
        ├── styles.css            # 雪夜光效、拆礼物、信纸展开与移动端排版
        ├── app.js                # 交互状态机、雪花画布、音乐播放与容错
        └── assets/
            └── jingle-bells.mp3  # 轻柔八音盒版 Jingle Bells 循环音频
```

## 修改 2026 年信件内容

只需编辑 `christmas/2026/config.js`：

```js
window.CARD_CONFIG = {
  year: "2026",
  pageTitle: "圣诞快乐 · 2026",
  salutation: "亲爱的你：",
  paragraphs: [
    "圣诞快乐！Merry Christmas!"
  ],
  signature: "藤井树",
  dateLabel: "2026年圣诞夜",
  music: {
    src: "./assets/jingle-bells.mp3",
    title: "Jingle Bells",
    volume: 0.42
  }
};
```

- 如需多段长信，在 `paragraphs` 数组中按段添加字符串即可，手机竖屏下信纸区域自动支持上下滚动阅读至末尾署名。
- 邮件中请直接放年度固定链接，例如：
  - User Pages：`https://<用户名>.github.io/christmas/2026/`
  - Project Pages：`https://<用户名>.github.io/<仓库名>/christmas/2026/`

## 发布到 GitHub Pages

1. 在 GitHub 新建仓库并推送本目录代码到 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Add 2026 Christmas card"
   git branch -M main
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```
2. 打开仓库 `Settings -> Pages`，将 `Source` 设为 `GitHub Actions`（或 `Deploy from a branch -> main / root`）。
3. 部署完成后，通过 `.../christmas/2026/` 访问并放进圣诞邮件。

## 历年贺卡留存（新增下一年）

下一年（例如 2027 年）新增贺卡时，运行：

```powershell
.\scripts\new-year.ps1 -Year 2027 -FromYear 2026
```

- `christmas/2026/` 下的所有文件（文字、样式、脚本、音乐）完全保持原样，原邮件链接永久有效。
- 如需让首页默认进入新年份，只需修改根目录 `index.html` 与 `christmas/index.html` 的跳转目标为 `2027`。
