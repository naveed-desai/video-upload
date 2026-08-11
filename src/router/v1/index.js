const express = require('express');
const router = express.Router();

const uploadRoutes = require('./upload.Routes');
const healthRoutes = require('./health.Routes');

router.use('/health', healthRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;
