import './App.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IAttachmentField } from '@lark-base-open/js-sdk';
import { TabPane, Tabs, Typography } from '@douyinfe/semi-ui';
import { useTheme } from './hooks/useTheme';
import { useTableContext } from './hooks/useTableContext';
import { useTaskExecutor } from './hooks/useTaskExecutor';
import { readAllBytes, writeBack, type AttachmentMeta } from './lib/attachment/io';
import SplitPanel from './components/panels/SplitPanel';
import MergePanel from './components/panels/MergePanel';
import ToImagePanel from './components/panels/ToImagePanel';
import WatermarkPanel from './components/panels/WatermarkPanel';
import OutputBar from './components/common/OutputBar';
import ProgressBar from './components/common/ProgressBar';
import ResultBar from './components/common/ResultBar';
import WorkerSmoke from './components/WorkerSmoke';
import PocPage from './components/PocPage';
import QaPage from './components/QaPage';
import type { PanelTask } from './components/panels/types';
import type { OutputFile } from './lib/pdf/split';

export default function App() {
  const { t } = useTranslation();
  useTheme();
  const ctx = useTableContext();
  const executor = useTaskExecutor();
  const [route, setRoute] = useState(window.location.hash);
  // Tab 跟随 hash（#/merge 等，深链 + hash 路由合规）
  const HASH_TABS = ['split', 'merge', 'toImage', 'watermark'] as const;
  const tabFromHash = () => {
    const h = window.location.hash.replace('#/', '');
    return (HASH_TABS as readonly string[]).includes(h) ? h : 'split';
  };
  const [tab, setTabState] = useState(tabFromHash);
  const setTab = (t: string) => {
    setTabState(t);
    window.location.hash = `/${t}`;
  };
  const [outputFieldId, setOutputFieldId] = useState<string | null>(null);
  const [pageProgress, setPageProgress] = useState<{ done: number; total: number } | null>(null);
  const taskRef = useRef<PanelTask | null>(null);

  useEffect(() => {
    const onHash = () => {
      setRoute(window.location.hash);
      // hash 变化同步 Tab（仅主路由）
      const h = window.location.hash.replace('#/', '');
      if ((['split', 'merge', 'toImage', 'watermark'] as string[]).includes(h)) setTabState(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // 字节读取缓存（token 级）：面板 read 预热 + process 复用，避免重复下载（A2）
  const bytesCache = useRef(new Map<string, Uint8Array>());
  const readBytes = useCallback(
    async (metas: AttachmentMeta[]) => {
      const missing = metas.filter((m) => !bytesCache.current.has(m.token));
      if (missing.length > 0 && ctx.table && ctx.inputFieldId) {
        const field = await ctx.table.getField<IAttachmentField>(ctx.inputFieldId);
        const fresh = await readAllBytes(field, missing);
        for (const [tk, bytes] of fresh) bytesCache.current.set(tk, bytes);
      }
      return new Map(metas.map((m) => [m.token, bytesCache.current.get(m.token)!]));
    },
    [ctx.table, ctx.inputFieldId],
  );

  const writeFiles = useCallback(
    async (files: OutputFile[], fieldId: string) => {
      if (!ctx.table || !ctx.recordId) return;
      const field = await ctx.table.getField<IAttachmentField>(fieldId);
      await writeBack(
        field,
        ctx.recordId,
        files.map((f) => new File([f.bytes.buffer as ArrayBuffer], f.name, { type: 'application/pdf' })),
      );
    },
    [ctx.table, ctx.recordId],
  );

  const countExisting = useCallback(
    async (fieldId: string) => {
      if (!ctx.table || !ctx.recordId) return 0;
      const field = await ctx.table.getField<IAttachmentField>(fieldId);
      return ((await field.getValue(ctx.recordId)) ?? []).length;
    },
    [ctx.table, ctx.recordId],
  );

  const registerTask = useCallback((task: PanelTask | null) => {
    taskRef.current = task;
  }, []);

  if (route.startsWith('#/smoke')) return <WorkerSmoke />;
  if (route.startsWith('#/poc')) return <PocPage />;
  if (route.startsWith('#/qa')) return <QaPage />;

  const panelProps = {
    ctx,
    executor,
    registerTask,
    setPageProgress,
    readBytes,
    writeFiles,
    countExisting,
    outputFieldId,
  };

  const successText = executor.result?.ok
    ? t('result.success', {
        count: executor.result.files?.length ?? 0,
        field: ctx.attachmentFields.find((f) => f.id === outputFieldId)?.name ?? '',
      })
    : undefined;

  return (
    <main className="main" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <div className="p-head">
        <div className="logo">P</div>
        <div className="p-title">{t('app.title')}</div>
      </div>

      {/* 上下文条（D10：执行中变灰提示） */}
      <div className={`ctxbar${executor.running ? ' ctxbar-busy' : ''}`}>
        {executor.running
          ? t('ctx.executing')
          : ctx.recordId
            ? `${t('ctx.targetRecord')}：${ctx.recordLabel ?? ctx.recordId}${ctx.selectedCount > 1 ? `（已选 ${ctx.selectedCount} 条，操作第 1 条）` : ''}`
            : t('ctx.noRecord')}
        {' · '}
        <Typography.Text size="small" type="secondary">🔒 {t('app.privacy')}</Typography.Text>
      </div>

      <Tabs type="button" activeKey={tab} onChange={setTab} style={{ flex: 'none' }}>
        <TabPane tab={t('tab.split')} itemKey="split" />
        <TabPane tab={t('tab.merge')} itemKey="merge" />
        <TabPane tab={t('tab.toImage')} itemKey="toImage" />
        <TabPane tab={t('tab.watermark')} itemKey="watermark" />
      </Tabs>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'split' && <SplitPanel {...panelProps} />}
        {tab === 'merge' && <MergePanel {...panelProps} />}
        {tab === 'toImage' && <ToImagePanel {...panelProps} />}
        {tab === 'watermark' && <WatermarkPanel {...panelProps} />}
      </div>

      <ProgressBar progress={executor.progress} pageProgress={pageProgress} />
      <ResultBar
        result={executor.result}
        successText={successText}
        onClose={executor.clearResult}
      />
      <OutputBar
        fields={ctx.attachmentFields}
        excludeFieldId={ctx.inputFieldId}
        outputFieldId={outputFieldId}
        onOutputFieldChange={setOutputFieldId}
        canExecute={taskRef.current?.canExecute ?? false}
        disabledReason={taskRef.current?.disabledReason}
        running={executor.running}
        onWrite={async () => taskRef.current?.write()}
        onDownload={async () => taskRef.current?.download()}
        countExisting={() => countExisting(outputFieldId ?? '')}
      />
    </main>
  );
}
