const express = require('express');
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('management'));

router.get('/feedback', reportController.getFeedbackReport);
router.get('/complaints', reportController.getComplaintsReport);
router.get('/ratings', reportController.getRatingsReport);

module.exports = router;
