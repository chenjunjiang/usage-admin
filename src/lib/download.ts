// 下载通道（D8/E7）：单文件直出，多文件打 ZIP（JSZip + STORE 不压缩）
import JSZip from "jszip";
import { dedupeName } from "./pdf/naming";
import type { OutputFile } from "./pdf/split";

function saveBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  // 释放对象 URL（E5：大文件不长期驻留内存）
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function downloadFiles(files: OutputFile[]): Promise<void> {
  if (files.length === 0) return;
  if (files.length === 1) {
    saveBlob(files[0].name, new Blob([files[0].bytes.buffer as ArrayBuffer]));
    return;
  }
  const zip = new JSZip();
  const used = new Set<string>();
  for (const f of files) {
    // zip 内文件名复用同一套 sanitize+去重（S4），写入前 NFC
    zip.file(dedupeName(f.name.normalize("NFC"), used), f.bytes, { compression: "STORE" });
  }
  const blob = await zip.generateAsync({ type: "blob" });
  saveBlob("pdf-toolbox-output.zip", blob);
}
