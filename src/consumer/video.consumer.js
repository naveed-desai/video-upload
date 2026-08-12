const fs = require('fs');
const path = require('path');
const {redisClient} = require('../connection/redis');

const {consumer} = require('../connection/kafka');

const fileStreams = new Map();

const connectConsumer = async () => {
  try {
    await consumer.connect();

    console.log('Kafka consumer connected');

    await consumer.subscribe({
      topic: 'video-upload',
      fromBeginning: true,
    });

    console.log('Kafka consumer subscribed to video-upload');

    await consumer.run({
      eachMessage: async ({message}) => {
        try {
          const uploadId = message.headers.uploadId.toString();
          const chunkNumber = Number(message.headers.chunkNumber.toString());
          const totalChunks = Number(message.headers.totalChunks.toString());
          const fileName = message.headers.fileName.toString();

          const chunk = message.value;

          const uploadDir = path.join(process.cwd(), 'uploads');

          if (!fileStreams.has(uploadId)) {
            const filePath = path.join(uploadDir, `${uploadId}-${fileName}`);

            const writeStream = fs.createWriteStream(filePath);

            fileStreams.set(uploadId, writeStream);

            console.log(`Created file: ${filePath}`);
          }

          const writeStream = fileStreams.get(uploadId);

          await new Promise((resolve, reject) => {
            writeStream.write(chunk, (error) => {
              if (error) {
                reject(error);
              } else {
                resolve();
              }
            });
          });

          const uploadKey = `upload:${uploadId}`;

          const currentUploadedBytes = await redisClient.hGet(
            uploadKey,
            'uploadedBytes',
          );

          const uploadedBytes =
            Number(currentUploadedBytes || 0) + chunk.length;

          const totalBytes = Number(
            await redisClient.hGet(uploadKey, 'totalBytes'),
          );

          const percentage = Math.round((uploadedBytes / totalBytes) * 100);

          await redisClient.hSet(uploadKey, {
            uploadedBytes: uploadedBytes.toString(),
            percentage: percentage.toString(),
            status: 'processing',
          });

          if (chunkNumber === totalChunks - 1) {
            await new Promise((resolve, reject) => {
              writeStream.end(() => {
                resolve();
              });

              writeStream.on('error', reject);
            });

            await redisClient.hSet(`upload:${uploadId}`, {
              uploadedBytes: totalBytes.toString(),
              percentage: '100',
              status: 'completed',
            });

            fileStreams.delete(uploadId);

            console.log(`Video ${uploadId} completed successfully`);
          }
        } catch (error) {
          console.error('Error processing Kafka chunk:', error);
        }
      },
    });
  } catch (error) {
    console.error('Kafka consumer error:', error);
    throw error;
  }
};

module.exports = {
  connectConsumer,
};
