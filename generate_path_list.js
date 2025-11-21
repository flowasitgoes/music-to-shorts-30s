const fs = require('fs');
const path = require('path');

const inputTxt = '100 tracks from 100 sets.txt';
const musicDir = '/Users/flowasitgoes/DJ/music-310-04-25-2025';
const outputTxt = 'track_paths.txt';

// 讀取txt檔案
const content = fs.readFileSync(inputTxt, 'utf-8');

// 用正則找出所有 File Name: ...mp3
const regex = /File Name: (.+\.mp3)/g;
let match;
const fileNames = [];
while ((match = regex.exec(content)) !== null) {
  fileNames.push(match[1]);
}

// 組合完整路徑
const fullPaths = fileNames.map(name => path.join(musicDir, name));

// 輸出到檔案
fs.writeFileSync(outputTxt, fullPaths.join('\n'), 'utf-8');

console.log(`已產生 ${fullPaths.length} 筆路徑，輸出到 ${outputTxt}`); 