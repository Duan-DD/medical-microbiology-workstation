# 医学微生物学 AI 智能学习工作站

面向本科课程学习的纯静态网站，使用 HTML、CSS 和 JavaScript。知识点整理按人民卫生出版社《医学微生物学》第 10 版（郭晓奎、彭宜红主编，ISBN 978-7-117-36593-2）的顺序逐节编写。正文含绪论与 39 章，共 140 个小节和第 35 章整章笔记，另有 10 个附录条目。[教材公开目录](https://search.megbook.com.tw/mall/detail.jsp?proID=4018030)

## 打开网站

双击项目根目录的 `index.html` 可直接预览。部分浏览器对本地文件的 LocalStorage 行为不同，验证持久化时可在本目录运行 `python -m http.server 8000`，然后在当前设备浏览器访问 `http://localhost:8000/`。教师访问使用 GitHub Pages 显示的实际公开网址。

## 网站使用说明

| 模块 | 操作 |
| --- | --- |
| 今日复习 | 从工作台或侧栏打开，查看到期小节和错题。展开「接下来安排」可看未来的复习日期。 |
| 教材知识问答 | 输入关键词或点击常见问题。结果来自本地知识库。 |
| 知识点整理 | 按章节或关键词查找。151 个条目均提供精读和公开参考资料，可保存本节笔记。读完后可标记「忘了」「有点模糊」或「熟练」，安排下次复习。 |
| 知识点背诵版 | 直接读 63 张速通卡片，支持理解版、收藏和掌握状态筛选。 |
| 智能生成题目 | 选择章节、题型、难度与数量。可用题目少于指定数量时，抽取全部可用题目。完成全部题目后交卷，可看得分、答案及解析。 |
| 错题复习 | 客观题答错后自动入本并安排次日复习。可回看对应小节、重练原题、换一道同小节的题或标记已掌握。 |
| 学习记录 | 填写当日内容和总结。同一天更新同一条记录。可查看掌握进度、打卡历史与每次练习详情。 |

当前题库共 477 道，包含 281 道单选、65 道多选、67 道判断和 64 道简答。绪论和 39 个编号章节均提供这四种题型。每道题同权。单选、判断和多选按答案集合给分。简答按命中的关键词组占比给参考分，语义与题意需人工结合参考答案核对。学习掌握率为已掌握知识点数除以当前知识库条目数。累计已答题数按交卷统计。

### 速通顺序

「主线必看」包括细菌学总论（第 1–8 章）、球菌和肠杆菌科（第 9–10 章）、病毒学总论（第 23–25 章）及肝炎病毒（第 29 章），共 224 道题。「重点巩固」包括厌氧菌、分枝杆菌、呼吸道病毒、肠道病毒、疱疹病毒、朊粒、真菌学及人体微生物群，共 126 道题。顺序用于本站的本科速通复习，具体考核范围以任课教师要求为准。章节对应关系可查阅[教材公开目录](https://search.megbook.com.tw/mall/detail.jsp?proID=4018030)。

日常使用同一设备、同一浏览器和同一网址时，记录自动保存。侧栏和「学习记录 → 数据备份」会显示保存状态。有暂未保存的改动时，可重试或导出当前备份。浏览器支持时，可在此开启长期保留。

关闭、刷新或离开网页时，浏览器可显示离开确认。侧栏的「退出前检查」提供「保存当前数据」和「导出 JSON」。两项操作都包括当前修改的笔记和已填好学习内容的打卡。完成答题后可交卷或提交重练答案。

换用新浏览器、设备或网址前，可在「数据备份」导出 JSON 并在新环境导入。确认导入会替换当前浏览器中的学习数据。清除站点数据前也可先备份。

复习日期以浏览器本地日期为准。「忘了」和「有点模糊」分别安排在 1 天和 3 天后。「熟练」从 7 天开始，到期后持续标记熟练可拉长到 14 天、30 天。错题首次重练答对安排在 3 天后，到期再答对可拉长到 7 天、14 天。重练答错次日再练。旧版备份可继续导入，已有待复习错题会进入清单。

## 题库校订参考

- 基础概念、分类与比较见 [站内参考资料](./references.html)，每个主题附对应的课程或机构出处。细菌遗传可直接阅读 [Kaiser 微生物学课程的水平基因转移讲义](https://cwoer.ccbcmd.edu/science/microbiology/lecture/unit2/HGT/HGT.html)。
- 病毒分类和临床概念采用 [ICTV 肺病毒科报告](https://ictv.global/report/chapter/pneumoviridae/pneumoviridae)、[WHO 脓毒症](https://www.who.int/news-room/fact-sheets/detail/sepsis/) 和 [WHO 登革热](https://www.who.int/en/news-room/fact-sheets/detail/dengue-and-severe-dengue)。
- 检测与免疫考点参考 [CDC Pink Book](https://www.cdc.gov/pinkbook/hcp/table-of-contents/)、[乙肝标志物解读](https://www.cdc.gov/hepatitis-b/hcp/diagnosis-testing/index.html)、[梅毒实验室检测](https://www.cdc.gov/mmwr/volumes/73/rr/rr7301a1.htm)、[消毒灭菌术语](https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/introduction-methods-definition-of-terms.html) 和 [抗原漂移与转换](https://www.cdc.gov/flu/php/viruses/change.html)。
- 速通卡片的检测和判读还参考 [丙肝抗体与 RNA](https://www.cdc.gov/hepatitis-c/hcp/diagnosis-testing/)、[结核检测与诊断](https://www.cdc.gov/tb/hcp/testing-diagnosis/index.html)、[艰难拟梭菌定植与感染](https://www.cdc.gov/c-diff/hcp/clinical-overview/) 和 [人体微生物群研究全文 PDF](https://rcastoragev2.blob.core.windows.net/3ff71aded835dab583b10f4b8a8ff714/PMC3564958.pdf)。
- 逐节复习笔记参考 [第 10 版考试内容大纲](https://yz.chsi.com.cn/sch/viewBulletin--infoId-3557043345%2CcategoryId-472559%2CschId-368586%2Cmindex-12.dhtml)、[发热伴血小板减少综合征资料 PDF](https://www.chinacdc.cn/jkyj/crb2/yl/frbxxb/jswj/202604/P020260421553089697888.pdf)、[WHO 真菌优先清单](https://www.who.int/publications/i/item/9789240060241)、[WHO 2017 年细菌优先清单](https://www.who.int/news-room/detail/27-02-2017-who-publishes-list-of-bacteria-for-which-new-antibiotics-are-urgently-needed/) 和 [WHO 2024 年细菌优先清单](https://www.who.int/publications/i/item/9789240093461)。

## 增加教材内容

数据集中在 `data/` 下，修改后刷新页面即可预览。教材内容可自行概括，个人页码或复习记录可写在「我的学习笔记」。

- `chapters.js` 存放篇章目录及两个复习优先级。每个章节是 `[章节 ID, "标题"]`。已有有效 ID 包括 `"intro"`、数字 `1` 至 `39`、`"appendix-1"` 和 `"appendix-2"`。
- `section-notes.js` 按章节存放教材小节及复习内容。小节采用原书顺序，本节笔记以章节和序号保存。`review` 为期末精读列表，每项填写 `["小标题", "说明"]`。`extra` 为补充考点列表，`referenceIds` 对应文件末尾的公开参考资料，可填写无需登录即可阅读的页面或 PDF。`topicIds` 可关联已有知识卡片。
- `topics.js` 存放知识点。复制数组中的一个对象，按下例填写。每条使用唯一且稳定的英文数字 `id`，以免个人笔记、收藏及掌握状态失联。修改 `quickQuestions` 可调整问答快捷入口，`keywords` 适合加入常用术语、别名或拼写。
- `questions.js` 存放练习题。客观题的 `answer` 为从 `0` 开始的选项序号数组。单选和判断填一个序号，多选填所有正确序号。题型选项包括 `single`、`multiple`、`truefalse`、`short`，难度包括 `basic`、`medium`、`advanced`。简答题填写 `reference` 和 `groups`，每组列出可接受的近义表达。已发布题目应保留 `id`。如果题干或答案发生实质变更，建议使用新 ID。
- `question-sections.js` 将客观题 ID 对应到教材小节 ID。涉多个病原的比较题可填多个小节，例如 `["section-29-2", "section-29-3"]`。链接指向同一章的小节。新增客观题可同时补充映射，错题本会据此提供对应小节和同节换题。

知识点示例格式

```js
{
  id: "chapter-1-example",
  chapter: 1,
  title: "填写知识点标题",
  summary: "填写一句概述",
  tags: ["标签"],
  keywords: ["术语", "常见表达"],
  sections: {
    "定义": "填写定义",
    "特点": "填写特点",
    "机制": "填写机制"
  },
  memory: ["第一条背诵要点", "第二条背诵要点"]
}
```

客观题示例格式

```js
{
  id: "chapter-1-q-example",
  chapter: 1,
  type: "single",
  level: "basic",
  prompt: "填写题干",
  options: ["选项 A", "选项 B", "选项 C"],
  answer: [1],
  explanation: "填写选项 B 正确的原因"
}
```

简答题示例格式

```js
{
  id: "chapter-1-short-example",
  chapter: 1,
  type: "short",
  level: "medium",
  prompt: "填写题干",
  reference: "填写参考答案",
  groups: [["要点一", "要点一的近义表达"], ["要点二"]],
  explanation: "填写解析"
}
```

## GitHub Pages 发布

1. 登录 GitHub，新建一个 **Public** 仓库。已有本地项目时，可以创建空仓库。
2. 把项目根目录内的文件上传到仓库的 `main` 分支，保持 `index.html` 在仓库根目录，并保留 `assets/`、`data/`、`js/` 的路径。使用 Git 推送时，提交根目录的 `.nojekyll`。
3. 打开仓库的 **Settings → Pages**。在 **Source** 选择 **Deploy from a branch**，分支选择 `main`，目录选择 **/(root)**，然后保存。
4. 进入仓库的 **Actions** 查看 Pages 发布状态。完成后，在 **Settings → Pages** 点击 **Visit site**，用退出登录的浏览器窗口打开，确认教师能直接访问。
5. 后续修改 `data/`、页面或样式后，将改动提交到 `main`，GitHub Pages 会重新发布。

部署步骤参考 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 项目结构

```text
index.html        页面入口
styles.css        全局青绿色变量、布局与组件样式
assets/           站点图标和显微镜主视觉
data/             目录、知识点、快捷提问与题库
js/store.js       LocalStorage 和备份格式验证
js/app.js         页面渲染、检索、答题及交互
.nojekyll         GitHub Pages 静态发布标记
```

### 主视觉

`assets/lab-hero.webp` 由内置 ImageGen 生成并压缩为 WebP。生成提示词为一张大学医学微生物学仪表盘使用的横向实验室照片，采用低饱和度薄荷灰与深青绿，右侧放置象牙白复合显微镜和浅玻璃培养皿，左侧留出浅雾背景，使用柔和自然光，无文字、标志和人物。
