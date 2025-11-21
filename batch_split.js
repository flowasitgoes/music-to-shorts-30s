const fs = require('fs');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');

const inputList = '100 music file paths.txt';
const processingDir = 'processing';
const segmentLength = 45;
const segmentIndex = 3;

// 確保 processing 資料夾存在
if (!fs.existsSync(processingDir)) {
  fs.mkdirSync(processingDir);
}

// 讀取所有路徑
const lines = fs.readFileSync(inputList, 'utf-8')
  .split('\n')
  .map(line => line.trim())
  .filter(line => line.length > 0);

async function processOne(index, sourcePath) {
  return new Promise((resolve, reject) => {
    const fileIndex = String(index + 1).padStart(2, '0');
    const fileName = path.basename(sourcePath);
    const processingPath = path.join(processingDir, fileName);
    const outputSegment = path.join(
      processingDir,
      `${fileIndex}_${fileName.replace(/\.mp3$/, '_part3.mp3')}`
    );

    // 複製檔案
    fs.copyFileSync(sourcePath, processingPath);
    console.log(`(${fileIndex}) 已複製到 ${processingPath}`);

    ffmpeg(processingPath)
      .setStartTime(segmentLength * (segmentIndex - 1))
      .setDuration(segmentLength)
      .output(outputSegment)
      .on('end', () => {
        console.log(`(${fileIndex}) 已產生第三個片段: ${outputSegment}`);
        fs.unlinkSync(processingPath);
        console.log(`(${fileIndex}) 已刪除原始檔案: ${processingPath}`);
        resolve();
      })
      .on('error', (err) => {
        console.error(`(${fileIndex}) 分割時發生錯誤:`, err);
        fs.existsSync(processingPath) && fs.unlinkSync(processingPath);
        resolve(); // 跳過錯誤繼續
      })
      .run();
  });
}

(async () => {
  for (let i = 0; i < lines.length; i++) {
    await processOne(i, lines[i]);
  }
  console.log('全部處理完成！');
})(); 