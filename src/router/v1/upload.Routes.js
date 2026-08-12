const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  uploadVideo,
  getVideoDetails,
} = require('../../controllers/upload.Controller');

const uploadsPath = path.join(__dirname, '../../../uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

const upload = multer({ storage });
const router = express.Router();

router.post('/', upload.any(), uploadVideo);

router.get('/', getVideoDetails);

module.exports = router;
