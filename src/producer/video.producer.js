const {producer} = require('../connection/kafka');

const connectProducer = async () => {
  try {
    await producer.connect();

    console.log('Kafka producer connected');
  } catch (error) {
    console.error('Kafka producer connection error:', error);
    throw error;
  }
};

const sendVideoChunk = async ({
  uploadId,
  chunkNumber,
  totalChunks,
  fileName,
  chunk,
}) => {
  try {
    await producer.send({
      topic: 'video-upload',
      messages: [
        {
          key: uploadId,
          value: chunk,
          headers: {
            uploadId,
            chunkNumber: chunkNumber.toString(),
            totalChunks: totalChunks.toString(),
            fileName,
          },
        },
      ],
    });
  } catch (error) {
    console.error('Kafka video chunk error:', error);
    throw error;
  }
};

module.exports = {
  connectProducer,
  sendVideoChunk,
};
