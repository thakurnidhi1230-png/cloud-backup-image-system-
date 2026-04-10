const cloudinary = require("cloudinary").v2;

exports.getSignature = (req, res) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    
    // Cloudinary folder logic - you can specify a folder here if you want
    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp: timestamp,
        folder: "cloud-photos", // Optional folder in cloudinary
      },
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({ timestamp, signature });
  } catch (error) {
    res.status(500).json({ message: "Failed to generate signature", error: error.message });
  }
};
