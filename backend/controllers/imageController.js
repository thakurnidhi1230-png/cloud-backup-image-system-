const Image = require("../models/Image");
const cloudinary = require("cloudinary").v2;

// Configure Cloudinary for deletion
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.getImages = async (req, res) => {
  try {
    const { search } = req.query;
    let query = { userId: req.user.id };

    if (search) {
      query.tags = { $regex: search, $options: "i" }; // case-insensitive search
    }

    const images = await Image.find(query).sort({ createdAt: -1 });
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch images", error: error.message });
  }
};

exports.saveImageMetadata = async (req, res) => {
  try {
    const { imageUrl, publicId, tags } = req.body;

    if (!imageUrl || !publicId) {
      return res.status(400).json({ message: "Image URL and public ID are required" });
    }

    const newImage = await Image.create({
      userId: req.user.id,
      imageUrl,
      publicId,
      tags: tags || [],
    });

    res.status(201).json(newImage);
  } catch (error) {
    res.status(500).json({ message: "Failed to save image", error: error.message });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    // Verify the user owns the image
    if (image.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: "Not authorized" });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(image.publicId);

    // Delete from MongoDB
    await image.deleteOne();

    res.json({ message: "Image removed", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete image", error: error.message });
  }
};
