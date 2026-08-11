const express = require('express');
const {
  uploadVideo,
  getVideoDetails,
} = require('../../controllers/upload.Controller');
const router = express.Router();

router.post('/', uploadVideo);

router.get('/', getVideoDetails);

module.exports = router;
