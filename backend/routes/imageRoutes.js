import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";

const router = express.Router();

// === Multer Setup ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads";
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// === Upload Multiple Files ===
router.post("/upload", upload.array("files"), (req, res) => {
  res.json({ message: "Files uploaded", files: req.files });
});

// === Get All Images ===
router.get("/images", (req, res) => {
  const directory = "uploads";
  if (!fs.existsSync(directory)) return res.json([]);

  const files = fs.readdirSync(directory).map((file, i) => ({
    id: i + 1,
    name: file,
    url: `http://localhost:5000/uploads/${file}`,
  }));
  res.json(files);
});

// === Edit Image ===
router.put("/images/:id", upload.single("file"), (req, res) => {
  const directory = "uploads";
  const files = fs.readdirSync(directory);
  const index = parseInt(req.params.id) - 1;

  if (index < 0 || index >= files.length)
    return res.status(404).json({ message: "Image not found" });

  // Replace the old image file
  const oldFilePath = path.join(directory, files[index]);
  fs.unlinkSync(oldFilePath);
  fs.renameSync(req.file.path, oldFilePath);

  res.json({ message: "Image updated" });
});

// === Delete Image ===
router.delete("/images/:id", (req, res) => {
  const directory = "uploads";
  const files = fs.readdirSync(directory);
  const index = parseInt(req.params.id) - 1;

  if (index < 0 || index >= files.length)
    return res.status(404).json({ message: "Image not found" });

  fs.unlinkSync(path.join(directory, files[index]));
  res.json({ message: "Image deleted" });
});

export default router;
