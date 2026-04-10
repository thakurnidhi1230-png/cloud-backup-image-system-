const express = require("express");
const { getImages, saveImageMetadata, deleteImage } = require("../controllers/imageController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// All image routes require authentication
router.use(authMiddleware);

router.route("/")
  .get(getImages)
  .post(saveImageMetadata);

router.route("/:id")
  .delete(deleteImage);

module.exports = router;
