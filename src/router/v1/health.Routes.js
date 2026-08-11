const express = require('express');
const getSystemHealth = require('../../controllers/health.Controller');
const router = express.Router();

router.get('/', getSystemHealth);

module.exports = router;
