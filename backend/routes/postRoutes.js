import express from "express";
import Post from "../models/Post.js";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import path from "path";

const postRoutes = express.Router();

const storage = multer.diskStorage({
  destination: "./uploads/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

postRoutes.post("/", protect, upload.single("media"), async (req, res) => {
  try {
    const userId = req.user._id; 
    const post = await Post.create({
      user: userId,
      caption: req.body.caption,
      media: req.file ? req.file.filename : null, // fixed field name
    });

    const populated = await Post.findById(post._id).populate(
      "user",
      "username profilePic"
    );
    res.json(populated);
  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Error creating post" });
  }
});

postRoutes.post("/:id/like", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (!post.likes.includes(userId)) post.likes.push(userId);
    else post.likes.pull(userId);

    await post.save();
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error liking post" });
  }
});

postRoutes.post("/:id/comment", protect, async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    post.comments.push({ text, user: req.user._id });
    await post.save();

    const populated = await post.populate("comments.user", "username");
    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error adding comment" });
  }
});

postRoutes.get("/", protect, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("user", "username profilePic")
      .populate("comments.user", "username")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ message: "Error fetching posts" });
  }

});

export default postRoutes;
