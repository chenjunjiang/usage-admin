// 双向偏差口径（tasks 3.3 清单，与 spec「计数口径」一致；方向经原型 R1 评审校正）
// 徽章区分计数/错误率两类指标（原型 R4）；方向图标=形状+文字成对（aria-label + title）
const GLOSSARY: Array<['down' | 'up' | 'note', string]> = [
  ['down', '计数：24h 边缘缓存吞掉同参数重复渲染——偏保守'],
  ['note', 'tk 台阶：第二层上线时主体（tk）覆盖出现台阶——旧包无 tk、新包有 tk'],
  ['up', '计数：重试残余重复——5s 预算内重试成功可能重复计数'],
  ['note', 'schema 漂移剥离：越界键值剥离后入库，分布不含非法档位'],
  ['down', '计数：广告拦截可能拦掉打印台 beacon（少记）'],
  ['up', '错误率：deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）'],
  ['up', '错误率：render 类含用户输入非法，错误占比天然偏高'],
  ['down', '计数与错误率：被 kill 与 OOM 不可观测（口径不含）'],
  ['down', '计数：冷启动丢失——Neon 5 分钟挂起，低峰丢失率更高'],
  ['up', '计数：伪造与平台重试——公开端点可被灌入（按线日上限收敛）'],
  ['down', '计数：按线日上限触顶截断——超限事件不落库（少记）'],
  ['note', '识别线（条码识别）第二层提审前为盲区'],
];

const LABELS: Record<'down' | 'up' | 'note', string> = {
  down: '计数/错误率偏低',
  up: '计数/错误率偏高',
  note: '口径说明',
};

export function Glossary() {
  return (
    <div className="card">
      <details className="glossary" open>
        <summary>双向偏差口径（读数前必读）</summary>
        <div className="items">
          {GLOSSARY.map(([dir, text]) => (
            <div className="item" key={text}>
              <span
                className={`dir ${dir}`}
                aria-label={LABELS[dir]}
                title={LABELS[dir]}
              >
                {dir === 'down' ? '↓' : dir === 'up' ? '↑' : '—'}
              </span>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="decl">
          本数据为<b>运营统计口径</b>：趋势与有无使用有效，精确计数有上述偏差；不作为计费或限额依据（split_merge 的 usage_metered 以其自有库为准）。
        </div>
      </details>
    </div>
  );
}
