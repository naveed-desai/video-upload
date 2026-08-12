const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('../config/config');

const {redisClient} = require('../connection/redis');

const getChunkSize = () => Number(config.chunk_size) || 5242880;

const uploadVideo = async (req, res) => {
  try {
    let filePath;
    let fileName;
    let fileSize;

    if (req.files && req.files.length > 0) {
      const file = req.files[0];
      filePath = file.path;
      fileName = file.originalname;
      fileSize = file.size;
    }
    const chunkSize = getChunkSize();
    const totalChunks = Math.ceil(fileSize / chunkSize);

    const uploadId = crypto.randomUUID();
    await redisClient.hSet(`upload:${uploadId}`, {
      uploadId,
      fileName,
      sourcePath: filePath,
      fileSize: String(fileSize),
      chunkSize: String(chunkSize),
      totalChunks: String(totalChunks),
      processedChunks: '0',
      status: 'uploaded',
    });

    return res.status(200).json({
      success: true,
      uploadId,
      fileName,
      fileSize,
      chunkSize,
      totalChunks,
      status: 'uploaded',
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getVideoDetails = async (req, res) => {
  try {
    const {uploadId} = req.query;
    if (uploadId) {
      const data = await redisClient.hGetAll(`upload:${uploadId}`);
      if (!data || Object.keys(data).length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Video upload details not found',
        });
      }
      return res.status(200).json({
        success: true,
        data,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {uploadVideo, getVideoDetails};
