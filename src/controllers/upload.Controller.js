const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {redisClient} = require('../connection/redis');
const {sendVideoChunk} = require('../producer/video.producer');

const config = require('../config/config');

const uploadVideo = async (req, res) => {
  try {
    const uploadId = crypto.randomUUID();

    const totalBytes = Number(req.headers['content-length']);

    if (!totalBytes) {
      return res.status(400).json({
        success: false,
        message: 'Content-Length header is required',
      });
    }

    const fileName = `video-${Date.now()}.mp4`;

    const CHUNK_SIZE = 5 * 1024;

    const totalChunks = Math.ceil(totalBytes / CHUNK_SIZE);

    let chunkNumber = 0;
    let uploadedBytes = 0;
    let buffer = Buffer.alloc(0);

    await redisClient.hSet(`upload:${uploadId}`, {
      uploadId,
      fileName,
      totalBytes: totalBytes.toString(),
      uploadedBytes: '0',
      percentage: '0',
      status: 'uploading',
      totalChunks: totalChunks.toString(),
    });

    console.log('Upload started');
    console.log('Upload ID:', uploadId);
    console.log('Total bytes:', totalBytes);
    console.log('Total chunks:', totalChunks);

    req.on('data', async (chunk) => {
      req.pause();

      try {
        buffer = Buffer.concat([buffer, chunk]);

        while (buffer.length >= CHUNK_SIZE) {
          const videoChunk = buffer.subarray(0, CHUNK_SIZE);

          buffer = buffer.subarray(CHUNK_SIZE);

          await sendVideoChunk({
            uploadId,
            chunkNumber,
            totalChunks,
            fileName,
            chunk: videoChunk,
          });

          chunkNumber++;
        }

        req.resume();
      } catch (error) {
        console.error('Chunk processing error:', error);

        req.destroy(error);
      }
    });

    req.on('end', async () => {
      try {
        if (buffer.length > 0) {
          await sendVideoChunk({
            uploadId,
            chunkNumber,
            totalChunks,
            fileName,
            chunk: buffer,
          });

          uploadedBytes += buffer.length;
          chunkNumber++;
        }

        await redisClient.hSet(`upload:${uploadId}`, {
          uploadedBytes: uploadedBytes.toString(),
          percentage: '100',
          status: 'queued',
        });

        console.log('All chunks sent to Kafka');

        res.status(200).json({
          success: true,
          message: 'Video upload queued successfully',
          uploadId,
          fileName,
          totalBytes,
          totalChunks,
        });
      } catch (error) {
        console.error('Final chunk error:', error);

        await redisClient.hSet(`upload:${uploadId}`, {
          status: 'failed',
        });

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: 'Failed to send video to Kafka',
            uploadId,
          });
        }
      }
    });

    req.on('error', async (error) => {
      console.error('Request stream error:', error);

      await redisClient.hSet(`upload:${uploadId}`, {
        status: 'failed',
      });

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Upload failed',
          uploadId,
        });
      }
    });
  } catch (error) {
    console.error('Upload error:', error);

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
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

module.exports = {uploadVideo, getUploadProgress};
