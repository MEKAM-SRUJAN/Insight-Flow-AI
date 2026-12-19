const express = require('express');
const multer = require('multer');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  uploadDataset,
  getDatasets,
  getDatasetById,
  deleteDataset,
} = require('../controllers/datasetController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

router.route('/').get(protect, getDatasets);
router.post('/upload', protect, upload.single('file'), uploadDataset);
router.route('/:id').get(protect, getDatasetById).delete(protect, deleteDataset);

module.exports = router;
