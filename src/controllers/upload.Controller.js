const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {redisClient} = require('../connection/redis');

const config = require('../config/config');

const uploadVideo = async (req, res) => {
  try {
    const uploadId = crypto.randomUUID();
    const totalBytes = Number(req.headers['content-length']);
    const uploadDir = path.join(process.cwd(), 'uploads');

    const fileName = `video-${Date.now()}.mp4`;
    const filePath = path.join(uploadDir, fileName);

    const writeStream = fs.createWriteStream(filePath);
    let uploadedBytes = 0;

    // Create upload record in Redis
    redisClient.hSet(`upload:${uploadId}`, {
      uploadId,
      fileName,
      totalBytes: totalBytes.toString(),
      uploadedBytes: '0',
      percentage: '0',
      status: 'uploading',
    });

    console.log('Upload started');
    console.log('Upload ID:', uploadId);
    console.log('Total bytes:', totalBytes);

    req.on('data', (chunk) => {
      uploadedBytes += chunk.length;

      const percentage = Math.round((uploadedBytes / totalBytes) * 100);

      // Update Redis
      redisClient.hSet(`upload:${uploadId}`, {
        uploadedBytes: uploadedBytes.toString(),
        percentage: percentage.toString(),
      });
    });

    req.pipe(writeStream);

    writeStream.on('finish', () => {
      console.log('Video upload completed');

      res.status(200).json({
        success: true,
        message: 'Video uploaded successfully',
        uploadId,
        fileName,
        uploadedBytes: `${uploadedBytes} mb`,
      });
    });

    writeStream.on('error', (error) => {
      console.error('File write error:', error);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Failed to save video',
        });
      }
    });

    req.on('error', (error) => {
      console.error('Request stream error:', error);

      writeStream.destroy();

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Upload failed',
        });
      }
    });
  } catch (error) {
    console.error('failed to upload video', error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUploadProgress = async (req, res) => {
  try {
    const {uploadId} = req.params;
    
    const uploadData = await redisClient.hGetAll(`upload:${uploadId}`);

    if (!uploadData) {
      return res.status(404).json({
        success: false,
        message: 'Upload not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        uploadId: uploadData.uploadId,
        fileName: uploadData.fileName,
        totalBytes: Number(uploadData.totalBytes),
        uploadedBytes: Number(uploadData.uploadedBytes),
        percentage: Number(uploadData.percentage),
        status: uploadData.status,
      },
    });
  } catch (err) {
    console.error('Get upload progress error:', err.message);

    res.status(500).json({
      success: false,
      message: 'Failed to get upload progress',
    });
  }
};

const getVideoDetails = (req, res) => {
  res.status(200).json({
    success: true,
    data: 'the video',
  });
};

module.exports = {uploadVideo, getUploadProgress, getVideoDetails};
