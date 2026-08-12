const express = require('express');
const {
  uploadVideo,
  getVideoDetails,
  getUploadProgress,
} = require('../../controllers/upload.Controller');
const router = express.Router();

router.post('/', uploadVideo);

router.get('/:uploadId', getUploadProgress);

router.get('/:id', getVideoDetails);

module.exports = router;
