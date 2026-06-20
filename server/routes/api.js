const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const auth = require('../middleware/auth');

// Controllers
const authController = require('../controllers/authController');
const transactionController = require('../controllers/transactionController');
const budgetController = require('../controllers/budgetController');
const savingsController = require('../controllers/savingsController');
const investmentController = require('../controllers/investmentController');
const subscriptionEmiController = require('../controllers/subscriptionEmiController');
const aiController = require('../controllers/aiController');
const reportController = require('../controllers/reportController');
const adminController = require('../controllers/adminController');

// Configure Multer for file uploads (receipt scanning)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// === AUTHENTICATION ROUTES ===
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/verify', auth, authController.verifyEmail);
router.post('/auth/forgot-password', authController.forgotPassword);
router.post('/auth/reset-password', authController.resetPassword);
router.get('/auth/profile', auth, authController.getProfile);
router.put('/auth/profile', auth, authController.updateProfile);

// === TRANSACTION ROUTES ===
router.post('/transactions', auth, upload.single('receipt'), transactionController.createTransaction);
router.get('/transactions', auth, transactionController.getTransactions);
router.put('/transactions/:id', auth, upload.single('receipt'), transactionController.updateTransaction);
router.delete('/transactions/:id', auth, transactionController.deleteTransaction);

// === BUDGET ROUTES ===
router.post('/budgets', auth, budgetController.setBudget);
router.get('/budgets/current', auth, budgetController.getCurrentBudget);

// === SAVINGS GOAL ROUTES ===
router.post('/savings', auth, savingsController.createGoal);
router.get('/savings', auth, savingsController.getGoals);
router.put('/savings/:id', auth, savingsController.updateGoal);
router.delete('/savings/:id', auth, savingsController.deleteGoal);

// === INVESTMENT ROUTES ===
router.post('/investments', auth, investmentController.addInvestment);
router.get('/investments', auth, investmentController.getInvestments);
router.put('/investments/:id', auth, investmentController.updateInvestment);
router.delete('/investments/:id', auth, investmentController.deleteInvestment);

// === SUBSCRIPTION ROUTES ===
router.post('/subscriptions', auth, subscriptionEmiController.createSubscription);
router.get('/subscriptions', auth, subscriptionEmiController.getSubscriptions);
router.put('/subscriptions/:id', auth, subscriptionEmiController.updateSubscription);
router.delete('/subscriptions/:id', auth, subscriptionEmiController.deleteSubscription);

// === EMI ROUTES ===
router.post('/emis', auth, subscriptionEmiController.createEmi);
router.get('/emis', auth, subscriptionEmiController.getEmis);
router.put('/emis/:id', auth, subscriptionEmiController.updateEmi);
router.delete('/emis/:id', auth, subscriptionEmiController.deleteEmi);

// === BILL REMINDERS ===
router.get('/reminders', auth, subscriptionEmiController.getReminders);

// === AI INSIGHTS ===
router.get('/ai/insights', auth, aiController.getInsights);

// === REPORT EXPORTS ===
router.get('/reports/csv', auth, reportController.exportCSV);
router.get('/reports/excel', auth, reportController.exportExcel);
router.get('/reports/pdf', auth, reportController.exportPDF);

// === ADMIN ROUTES ===
router.get('/admin/metrics', auth, adminController.getMetrics);
router.get('/admin/logs', auth, adminController.getLogs);
router.get('/admin/users', auth, adminController.getUsers);
router.post('/admin/feedback', (req, res, next) => {
  // Allow unauthenticated feedback, but parse token if present
  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return auth(req, res, next);
  }
  next();
}, adminController.submitFeedback);

module.exports = router;
