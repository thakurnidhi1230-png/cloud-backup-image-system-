const express = require("express");
const { getSignature } = require("../controllers/uploadController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/signature", authMiddleware, getSignature);

module.exports = router;
