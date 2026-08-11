const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../config/config');

const {redisClient} = require('../connection/redis');

const sourcePath = path.join(__dirname, '../../source/video.mp4');

const CHUNK_SIZE = Number(config.chunk_size);

const uploadVideo = async (req, res) => {
  try {
    if (!fs.existsSync(sourcePath)) {
      return res.status(404).json({
        success: false,
        message: 'Source video not found',
      });
    }

    const stats = fs.statSync(sourcePath);

    const fileSize = stats.size;

    const totalChunks = Math.ceil(fileSize / CHUNK_SIZE);

    const uploadId = crypto.randomUUID();
    await redisClient.hSet(`upload:${uploadId}`, {
      uploadId,
      fileName: 'video.mp4',
      sourcePath,
      fileSize,
      chunkSize: CHUNK_SIZE,
      totalChunks,
      processedChunks: 0,
      status: 'started',
    });
    return res.status(200).json({
      success: true,
      uploadId,
      fileName: 'video.mp4',
      fileSize,
      chunkSize: CHUNK_SIZE,
      totalChunks,
      status: 'started',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getVideoDetails = (req, res) => {
  res.status(200).json({
    success: true,
    data: 'the video',
  });
};

module.exports = {uploadVideo, getVideoDetails};
