# 原型体检报告

- 运行时间：2026-12-17 11:39:12，耗时 99 秒
- 范围：24 个页面；每页 360px / 410px × 浅色 / 深色 × 中 / 英 / 日 共 8 组版面检查，中文 360px 浅色那组附带交互检查；另含 55 个带参数的状态
- 结果：共 7642 项检查，失败 0 项
- 页面太高、另存了分段截图（part1、part2……，每段 1:1；原文件名那张是等比缩小的整页总览）：merge-once--error.html（360px ja，2 段）；merge-params.html（360px zh-CN，2 段）；merge-params.html（360px zh-CN 深色，2 段）；merge-params.html（360px en，3 段）；merge-params.html（360px ja，3 段）；merge-params.html（390px zh-CN，2 段）；merge-params.html（1440px zh-CN，2 段）；split-params.html（360px zh-CN，2 段）；split-params.html（360px zh-CN 深色，2 段）；split-params.html（360px en，3 段）；split-params.html（360px ja，3 段）；split-params.html（390px zh-CN，2 段）；split-params.html（1440px zh-CN，2 段）

| 页面 | 360 中 | 360 深色 | 360 英 | 360 日 | 410 中 | 410 深色 | 410 英 | 410 日 | 390 / 1440 中 |
|---|---|---|---|---|---|---|---|---|---|
| index--empty.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| index.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| merge-once--error.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| merge-once--loading.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| merge-once.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| merge-params.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| merge-report.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| migrate.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| runs--expired.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| runs--first.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| runs--multi.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| runs--offline.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| runs.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-config.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-d4.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-exec.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-params.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-preview--blocked.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-preview--d4.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-preview--error.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-preview--legacy.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-preview.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-report.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |
| split-rows.html | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 | 通过 |

## 交互检查

| 页面 | 项数 | 结果 |
|---|---|---|
| index--empty.html | 25 | 通过 |
| index.html | 18 | 通过 |
| merge-once--error.html | 26 | 通过 |
| merge-once--loading.html ?clear=1 | 48 | 通过 |
| merge-once.html ?step=2、?step=3、?step=3&pm=blocked、?step=3&pm=busy、?step=3&pm=loading、?step=3&pm=sample、?step=4、?step=4&write=new&clear=1 | 601 | 通过 |
| merge-params.html ?adv=1、?d6=1、?d6=1&hook=bad、?dedup=0、?drill=1、?drill=1&del=1、?drill=1&new=2&clear=1、?em=async&hook=bad、?guide=token、?limit=1、?new=2&clear=1、?precheck=fail、?tab=migrate | 1200 | 通过 |
| merge-report.html ?interrupted=1、?stopped=1 | 96 | 通过 |
| migrate.html | 27 | 通过 |
| runs--expired.html | 22 | 通过 |
| runs--first.html | 22 | 通过 |
| runs--multi.html | 26 | 通过 |
| runs--offline.html | 20 | 通过 |
| runs.html | 30 | 通过 |
| split-config.html ?step=2、?step=2&from=params | 156 | 通过 |
| split-d4.html ?create=1 | 57 | 通过 |
| split-exec.html ?d4=1、?d4=1&create=1、?d4=1&del=1、?del=1 | 130 | 通过 |
| split-params.html ?d4=1&create=1、?d4=1&exec=async、?exec=async、?trig=view、?trig=view&firstrun=1 | 372 | 通过 |
| split-preview--blocked.html | 25 | 通过 |
| split-preview--d4.html ?create=1、?create=1&block=noperm、?create=1&del=1、?del=1 | 176 | 通过 |
| split-preview--error.html | 26 | 通过 |
| split-preview--legacy.html | 28 | 通过 |
| split-preview.html ?del=1、?legacy=1、?loading=1、?sample=1 | 148 | 通过 |
| split-report.html ?d4=1、?d4=1&create=1&del=1&stopped=1、?d4=1&create=1&stopped=1、?d4=1&del=1、?d4=1&del=1&multi=1、?d4=1&stopped=1、?del=1、?del=1&stopped=1、?fused=1、?interrupted=1、?stopped=1 | 400 | 通过 |
| split-rows.html | 17 | 通过 |

## 失败明细

没有失败项。
