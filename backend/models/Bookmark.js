import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema({
  type: { type: String, enum: ['book', 'movie'], required: true },
  title: { type: String, required: true },
  thumbnail: { type: String },
  link: { type: String },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String }
});

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

export default Bookmark;
