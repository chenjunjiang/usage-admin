// T1/E8 冒烟页：验证 pdf.js worker 在真实边栏 iframe 内可经相对路径加载
// 流程：pdf-lib 生成 2 页 PDF -> pdf.js 渲染第 1 页到 canvas
// 验收：canvas 出现「Worker smoke OK」文字即通过；失败会在页面显示错误
import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import * as pdfjs from "pdfjs-dist";
// Vite 方式引入 worker：打包为独立资源文件，配合 base:'./' 生成相对路径
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export default function WorkerSmoke() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<string>("初始化…");

  useEffect(() => {
    (async () => {
      try {
        // 1. pdf-lib 生成测试 PDF
        const doc = await PDFDocument.create();
        const page = doc.addPage([400, 200]);
        page.drawText("Worker smoke OK", { x: 100, y: 100, size: 24 });
        doc.addPage([400, 200]);
        const bytes = await doc.save();
        setStatus(`pdf-lib 生成成功（${doc.getPageCount()} 页），开始 pdf.js 渲染…`);

        // 2. pdf.js 渲染第 1 页（worker 在此真正加载）
        const pdf = await pdfjs.getDocument({ data: bytes }).promise;
        const p1 = await pdf.getPage(1);
        const viewport = p1.getViewport({ scale: 1.5 });
        const canvas = canvasRef.current!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await p1.render({ canvasContext: canvas.getContext("2d")!, viewport }).promise;
        setStatus(`✅ 通过：pdf.js ${pdfjs.version} worker 加载成功并渲染完成`);
      } catch (e) {
        setStatus(`❌ 失败：${e instanceof Error ? e.message : String(e)}`);
      }
    })();
  }, []);

  return (
    <main style={{ padding: 12 }}>
      <h4>pdf.js worker 冒烟（E8 前置验证）</h4>
      <p style={{ fontSize: 13 }}>{status}</p>
      <canvas ref={canvasRef} style={{ border: "1px solid #ccc" }} />
    </main>
  );
}
