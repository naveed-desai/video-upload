const express = require('express');
const {
  uploadVideo,
  getUploadProgress,
} = require('../../controllers/upload.Controller');
const router = express.Router();

router.post('/', uploadVideo);

router.get('/:uploadId', getUploadProgress);

module.exports = router;
