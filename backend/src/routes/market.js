const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');

router.get('/prices', marketController.getLivePrices);
router.get('/chart/:symbol', marketController.getChartData);
router.post('/cache/clear', marketController.clearCache);

module.exports = router;
