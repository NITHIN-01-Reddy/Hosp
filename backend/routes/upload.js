const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Create "uploads" folder if it doesn't exist
const fs = require('fs');
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
    cb(null, uniqueName);
  }
});

// Create multer upload instance
const upload = multer({ storage });

// POST /api/upload — single file upload
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  
  // Send back URL that frontend can access
  res.json({ fileUrl: `/uploads/${req.file.filename}` });
});

module.exports = router;
