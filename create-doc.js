const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat, PageBreak } = require('docx');
const fs = require('fs');

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: "微软雅黑", size: 24 } // 12pt default
      }
    },
    paragraphStyles: [
      {
        id: "Heading1",
        name: "Heading 1",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 36, bold: true, font: "微软雅黑" },
        paragraph: { spacing: { before: 360, after: 240 } }
      },
      {
        id: "Heading2",
        name: "Heading 2",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 28, bold: true, font: "微软雅黑" },
        paragraph: { spacing: { before: 280, after: 180 } }
      },
      {
        id: "Heading3",
        name: "Heading 3",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 24, bold: true, font: "微软雅黑" },
        paragraph: { spacing: { before: 200, after: 120 } }
      },
    ]
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "●",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "bullets2",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "○",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1080, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 }, // A4
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1800 } // about 2.5cm left margin for binding
      }
    },
    children: [
      // 标题
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
        children: [
          new TextRun({
            text: "动态网站职业技能考核演示讲解词",
            bold: true,
            size: 40,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 },
        children: [
          new TextRun({
            text: "情绪盲盒匿名分享平台",
            size: 28,
            font: "微软雅黑",
            color: "666666"
          })
        ]
      }),

      // 开场白
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "开场白", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 240, line: 360 },
        children: [
          new TextRun({
            text: "各位老师好，我今天演示的是一个情绪盲盒匿名分享平台。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 一、选题与创意
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "一、网站选题与创意特色", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "我设计的灵感来源于一个观察——现在很多年轻人不愿意直接向朋友倾诉负面情绪，觉得发朋友圈太公开、写日记又太孤独。所以我想，能不能做一个匿名的情绪分享平台，让用户可以像拆盲盒一样，随机看到别人的情绪故事，也可以发布自己的心情。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "原创设计亮点：", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 160, line: 360 },
        children: [
          new TextRun({
            text: "盲盒抽取机制：",
            bold: true,
            size: 24,
            font: "微软雅黑"
          }),
          new TextRun({
            text: '用户点击"随机抽取"，系统会从数据库中随机推送一个公开盲盒，有种开盲盒的惊喜感；',
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 160, line: 360 },
        children: [
          new TextRun({
            text: "情绪标签系统：",
            bold: true,
            size: 24,
            font: "微软雅黑"
          }),
          new TextRun({
            text: "支持开心、难过、焦虑、迷茫、愤怒等六种情绪分类，用户可以快速定位自己感兴趣的内容；",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "匿名互动：",
            bold: true,
            size: 24,
            font: "微软雅黑"
          }),
          new TextRun({
            text: "发布者和回复者都是匿名用户，不显示真实身份，保护用户隐私，降低表达门槛。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 二、界面设计
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "二、界面布局与视觉设计", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 160, line: 360 },
        children: [
          new TextRun({
            text: "在视觉上，我采用了温暖治愈系的配色方案。整体以浅粉、淡紫、浅蓝为主色调，搭配渐变背景，营造轻松舒适的氛围，让用户愿意在这里敞开心扉。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        spacing: { after: 160, line: 360 },
        children: [
          new TextRun({
            text: "页面采用卡片式布局，每个盲盒以独立的卡片展示，包含情绪标签、内容摘要、发布时间等关键信息，用户可以快速浏览和筛选。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "操作易用性：", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 160, line: 360 },
        children: [
          new TextRun({
            text: "简化注册流程：",
            bold: true,
            size: 24,
            font: "微软雅黑"
          }),
          new TextRun({
            text: "用户只需填写邮箱和昵称即可注册，不需要复杂的信息填写；",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "一键发布：",
            bold: true,
            size: 24,
            font: "微软雅黑"
          }),
          new TextRun({
            text: "发布盲盒只需三步——选择情绪、填写内容、选择是否公开，操作门槛很低。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "整体设计遵循移动优先原则，在手机端也能有良好的浏览体验。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 三、模块化结构
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "三、网站模块化结构", bold: true })]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "前台用户端包含：", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120, line: 360 },
        children: [
          new TextRun({ text: "首页：展示精选盲盒和随机抽取入口；", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120, line: 360 },
        children: [
          new TextRun({ text: "盲盒详情页：查看盲盒内容、回复互动；", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120, line: 360 },
        children: [
          new TextRun({ text: "个人中心：管理自己发布的盲盒、收藏的回复、查看回复通知；", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({ text: "登录注册：完整的用户认证流程。", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "后台管理端包含：", bold: true })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120, line: 360 },
        children: [
          new TextRun({ text: "用户管理：查看用户列表，冻结违规账号；", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120, line: 360 },
        children: [
          new TextRun({ text: "盲盒管理：查看所有盲盒，删除违规内容；", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({ text: "数据统计：查看平台整体数据。", size: 24, font: "微软雅黑" })
        ]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "数据库设计了5张核心数据表：users用户表、boxes盲盒表、replies回复表、likes点赞表、admin_logs管理日志表，表之间通过外键关联，形成完整的数据结构。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 四、核心功能
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "四、核心功能", bold: true })]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "1. 内容动态发布", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "内容动态发布功能是本系统的核心亮点。用户登录后，可以随时发布新的情绪盲盒。后台会实时更新数据库，记录发布者、内容、情绪类型、发布时间等信息。前台页面通过实时查询数据库，无需刷新页面即可加载最新内容。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "2. 后台管理", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "后台管理功能保障了平台的内容安全。管理员可以登录管理后台，对违规内容进行删除，对问题用户进行冻结。所有的管理操作都会记录到日志表中，方便追溯。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3. 随机抽取", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "随机抽取功能的实现逻辑是：前端发起查询请求，后端从数据库中筛选所有公开且未删除的盲盒，随机返回一个给用户。同时自动调用计数器，增加该盲盒的查看次数。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "4. 点赞与回复", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 200, line: 360 },
        children: [
          new TextRun({
            text: "点赞和回复功能实现了用户之间的互动。用户可以对其他人的回复点赞，也可以发布自己的匿名回复，形成一个温暖的情感社区。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 技术总结
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "技术总结", bold: true })]
      }),
      new Paragraph({
        spacing: { after: 240, line: 360 },
        children: [
          new TextRun({
            text: "整个项目采用 Next.js + Supabase 全栈开发，前端使用 React 组件化开发，后端利用 Supabase 的数据库和认证服务，实现了完整的动态网站功能。",
            size: 24,
            font: "微软雅黑"
          })
        ]
      }),

      // 结束语
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 480, after: 240 },
        children: [
          new TextRun({
            text: "以上就是我的网站演示，谢谢各位老师！",
            bold: true,
            size: 26,
            font: "微软雅黑"
          })
        ]
      }),

      // 提示
      new Paragraph({
        spacing: { before: 600, after: 120 },
        children: [
          new TextRun({
            text: "【提示】",
            bold: true,
            size: 22,
            font: "微软雅黑",
            color: "999999"
          })
        ]
      }),
      new Paragraph({
        spacing: { after: 120, line: 320 },
        children: [
          new TextRun({
            text: "讲解时语速适中，每个部分可以稍作停顿。提到技术细节时可以看着屏幕指出对应的功能模块，会更加直观。",
            size: 22,
            font: "微软雅黑",
            color: "999999"
          })
        ]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('e:/239025009/动态网站演示讲解词.docx', buffer);
  console.log('文档已生成：e:/239025009/动态网站演示讲解词.docx');
});
