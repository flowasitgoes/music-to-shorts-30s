const ffmpeg = require('fluent-ffmpeg');
const { getAudioDurationInSeconds } = require('get-audio-duration');
const path = require('path');
const fs = require('fs');

const inputFile = '01.mp3';
const segmentLength = 45; // 每段42秒

async function splitAudio() {
    try {
        // 确保输出目录存在
        const outputDir = 'output';
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir);
        }

        // 获取音频总时长
        const duration = await getAudioDurationInSeconds(inputFile);
        console.log(`音频总时长: ${duration}秒`);

        // 计算需要分割的片段数
        const segments = Math.floor(duration / segmentLength);
        console.log(`将分割成 ${segments} 个片段`);

        // 分割音频
        for (let i = 0; i < segments; i++) {
            const startTime = i * segmentLength;
            const outputFile = path.join(outputDir, `segment_${(i + 1).toString().padStart(2, '0')}.mp3`);

            await new Promise((resolve, reject) => {
                ffmpeg(inputFile)
                    .setStartTime(startTime)
                    .setDuration(segmentLength)
                    .output(outputFile)
                    .on('end', () => {
                        console.log(`已完成片段 ${i + 1}/${segments}`);
                        resolve();
                    })
                    .on('error', (err) => {
                        console.error(`处理片段 ${i + 1} 时发生错误:`, err);
                        reject(err);
                    })
                    .run();
            });
        }

        console.log('所有片段处理完成！');
    } catch (error) {
        console.error('发生错误:', error);
    }
}

splitAudio(); 