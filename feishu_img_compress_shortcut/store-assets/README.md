# store-assets 上架材料清单（图片压缩器）

| 文件 | 状态 | 用途 |
|---|---|---|
| `name.md` | ✅ 完成 | 三语名称 + 表单「简短描述」 |
| `category.md` | ✅ 完成 | 类目（附件处理/批量处理/内容转换）+ demo 录屏脚本 |
| `description.md` | ✅ 完成 | 详细介绍（问题/能力/用法/场景/隐私承诺/FAQ） |
| `icon-128.png` | ✅ 完成 | 128×128 RGBA（四角透明已程序验证 alpha=0）；4x 超采样抗锯齿，视觉判定通过（vision 两轮，v2 采纳） |
| `demo.mp4` | ⏳ **待录** | ≤20s 录屏，按 category.md 脚本录制；建议上架过审拿到生产字段后录（整列批量效果才真实；调试模式只跑第一行） |

## 提交信息（上架表单其他字段）

- 代码地址：github.com/chenjunjiang/feishu-img-compress-shortcut（含捷径包与 compress-render-api 渲染服务）
- 运行地址（渲染服务）：https://cmp.snapdiff.app （大陆直连已验证）
- 类别：字段捷径
