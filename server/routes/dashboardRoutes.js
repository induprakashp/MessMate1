const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/student', authorizeRoles('student'), dashboardController.getStudentDashboard);
router.get('/management', authorizeRoles('management'), dashboardController.getManagementDashboard);

module.exports = router;
