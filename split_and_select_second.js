const fs = require('fs');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');

// 取得命令列參數
const [,, fileIndex, sourcePath] = process.argv;
if (!fileIndex || !sourcePath) {
  console.error('請用法: node split_and_select_second.js <編號> <mp3完整路徑>');
  process.exit(1);
}

const processingDir = 'processing';
const segmentLength = 45; // 45秒
const segmentIndex = 3; // 第三段

// 確保 processing 資料夾存在
if (!fs.existsSync(processingDir)) {
  fs.mkdirSync(processingDir);
}

// 複製檔案到 processing 資料夾
const fileName = path.basename(sourcePath);
const processingPath = path.join(processingDir, fileName);
fs.copyFileSync(sourcePath, processingPath);
console.log(`已複製到 ${processingPath}`);

// 分割並只保留第三個片段，檔名以編號開頭
const outputSegment = path.join(
  processingDir,
  `${fileIndex}${fileName.replace(/\.mp3$/, '_part3.mp3')}`
);

ffmpeg(processingPath)
  .setStartTime(segmentLength * (segmentIndex - 1)) // 從第90秒開始
  .setDuration(segmentLength) // 取45秒
  .output(outputSegment)
  .on('end', () => {
    console.log(`已產生第三個片段: ${outputSegment}`);
    // 分割完成後刪除原始檔案
    fs.unlinkSync(processingPath);
    console.log(`已刪除原始檔案: ${processingPath}`);
  })
  .on('error', (err) => {
    console.error('分割時發生錯誤:', err);
  })
  .run(); 