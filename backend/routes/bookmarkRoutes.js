import express from 'express';
import Bookmark from '../models/Bookmark.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// GET all bookmarks
router.get('/', protect, async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.userId });
    res.json(bookmarks);
  } catch (err) {
    res.status(400).json({ message: 'Error fetching bookmarks' });
  }
});

// POST a new bookmark
router.post('/', protect, async (req, res) => {
  console.log("REQ BODY:", req.body);
  const { type, title, thumbnail, link, category } = req.body;

  try {
    const newBookmark = await Bookmark.create({ type, title, thumbnail, link, category, userId: req.userId });
    res.status(201).json(newBookmark);
  } catch (err) {
    res.status(400).json({ message: 'Error creating bookmark', error: err.message });
  }
});

// DELETE a bookmark by ID
router.delete('/:id', protect, async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      return res.status(404).json({ message: 'Bookmark not found' });
    }

    if (bookmark.userId.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this bookmark' });
    }

    await bookmark.deleteOne();
    res.json({ message: 'Bookmark deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Error deleting bookmark' });
  }
});


export default router;
