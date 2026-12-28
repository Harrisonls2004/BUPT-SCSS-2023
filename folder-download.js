/* Build folder ZIPs from public repository files, preserving relative paths. */
(() => {
  'use strict';
  const maxBytes = 512 * 1024 * 1024;
  async function createFolderZip(files, folder, {signal, onProgress, fetchFile}) {
    if (!files.length) throw new Error('文件夹中暂无可下载的资料。');
    if (files.length >= 65535 || files.reduce((sum, file) => sum + file.size, 0) > maxBytes) {
      throw new Error('此文件夹超过 512 MB 或文件数量过多，请选择其中较小的子文件夹下载。');
    }
    const chunks = [];
    let received = 0;
    let completed = 0;
    let finished = false;
    const zip = new fflate.Zip((error, chunk, final) => {
      if (error) throw error;
      chunks.push(chunk);
      finished = final;
    });
    const prefix = `${folder}/`;
    const name = folder.split('/').pop();
    try {
      for (const file of files) {
        signal.throwIfAborted();
        if (!file.path.startsWith(prefix)) throw new Error('文件不属于所选文件夹。');
        const relative = file.path.slice(prefix.length);
        if (relative.split('/').some((part) => !part || part === '..' || part === '.')) throw new Error('文件路径无效。');
        onProgress({completed, total: files.length, received, name: file.name});
        const response = await fetchFile(file, signal);
        if (!response.ok) throw new Error(`读取失败：${file.name}（HTTP ${response.status}），请重试。`);
        // Most course documents are already compressed; store them without recompression.
        const entry = new fflate.ZipPassThrough(`${name}/${relative}`);
        zip.add(entry);
        const reader = response.body.getReader();
        try {
          while (true) {
            signal.throwIfAborted();
            const {value, done} = await reader.read();
            signal.throwIfAborted();
            if (done) break;
            received += value.byteLength;
            if (received > maxBytes) throw new Error('文件夹超过 512 MB，请选择较小的子文件夹下载。');
            entry.push(value);
            onProgress({completed, total: files.length, received, name: file.name});
          }
        } finally {
          await reader.cancel().catch(() => {});
          reader.releaseLock();
        }
        entry.push(new Uint8Array(0), true);
        completed += 1;
        onProgress({completed, total: files.length, received, name: file.name});
      }
      signal.throwIfAborted();
      zip.end();
      if (!finished) throw new Error('打包未完成，请重试。');
      return new Blob(chunks, {type: 'application/zip'});
    } finally {
      zip.terminate();
    }
  }
  window.createFolderZip = createFolderZip;
})();
