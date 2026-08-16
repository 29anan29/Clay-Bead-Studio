# 拼豆画室 · Clay Bead Studio（跨平台版）

基于**原始网页原型**（Clay Design System，三栏布局 + 黏土拟物视觉）100% 还原，
使用 **TypeScript + React + Vite + Capacitor** 重构为可同时运行于
**Web / Android / iOS** 的跨平台应用。视觉、布局、交互与原网页原型保持一致，
仅针对移动端做了响应式布局与触控手势的适配增强。

---

## 还原的原始原型特征

- **三栏布局**：左侧调色板（24 色命名色板 + 自定义 HEX）、中央无限画布、右侧画布设置 + 导出卡
- **Clay 设计系统**：Warm Cream 背景、Oat Border、硬偏移阴影、Roobert/DM Sans 字体、Pomegranate 悬停旋转反馈
- **24 色 Clay 命名色板**：Cream / Parchment / Oat / Clay / Sand / Walnut / Charcoal / Slate / Sky / Cerulean / Periwinkle / Indigo / Mint / Teal / Forest / Sage / Olive / Butter / Marigold / Amber / Coral / Tomato / Pomegranate / Blush + 自定义色
- **无限画布**：滚轮缩放、空格+拖拽 / Pan 工具平移、落子按压动画、网格线随缩放淡入淡出
- **导出**：矢量 SVG（免扣/白底/自定义背景）、位图 PNG
- **中英双语**、本地自动保存、撤销/重做（60 步）

## 移动端增强（不改变视觉）

- **响应式三栏 → 单列堆叠**：窄屏下画布置顶、调色板与设置依次排列
- **触控手势**：单指绘制/擦除、双指捏合缩放、双指拖拽平移
- **原生能力**（Capacitor）：相册导入并自动像素化、文件导出（Android/iOS）

---

## 技术栈

| 层 | 选型 |
| --- | --- |
| 语言 | TypeScript（strict） |
| UI | React 18 + Vite 5 |
| 跨平台 | Capacitor 6（Android / iOS / Web） |
| 原生 | @capacitor/camera、filesystem、haptics |
| 样式 | 原版 clay.css + CSS 变量 |

---

## 目录结构

```
src/
├── App.tsx                  # 主应用（三栏 + 状态/历史/导出/导入）
├── main.tsx
├── types/index.ts           # 类型定义
├── constants/config.ts      # 调色板/文案/常量
├── theme/clayTheme.ts       # Clay 主题变量
├── i18n/index.ts            # 中英双语 hook
├── hooks/                   # （渲染逻辑内联于 CanvasStage）
├── utils/
│   ├── canvas.ts            # 绘制/珠子/线段插值
│   ├── svg.ts               # SVG 导出
│   ├── png.ts               # PNG 渲染
│   ├── hex.ts               # HEX 工具
│   └── file.ts              # 下载工具
├── native/
│   ├── device.ts            # 平台判断
│   └── camera.ts            # 相册导入像素化
└── components/
    ├── CanvasStage.tsx      # 画布 + 桌面/触控手势
    ├── PalettePanel.tsx     # 调色板
    ├── SettingsPanel.tsx    # 画布设置
    ├── ToolButton.tsx       # Clay 按钮
    └── icons.tsx            # SVG 图标
android/   # 自动生成
ios/       # 自动生成
```

---

## 命令

```bash
npm install
npm run dev        # Web 预览
npm run build      # 类型检查 + 生产构建（dist/）
npx cap sync       # 同步 web 资源到原生工程
npx cap open android   # Android Studio
npx cap open ios       # Xcode (需 macOS)
```

## 构建产物

- **Web**：`dist/`
- **Android**：`npx cap sync && npx cap open android` → Build → APK / AAB
- **iOS**：需在 macOS 执行 `npx cap sync && npx cap open ios` → Archive → App Store
