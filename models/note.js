import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, index: true },
  content: { type: String, default: "" }, // Stores ENCRYPTED string
  iv: { type: String, required: true },     // base64
  salt: { type: String, required: true },  
  passwordHash: { type: String, required: true }, // Stores bcrypt hash
  createdAt: { type: Date, default: Date.now },
  updatedAt:{type: Date, default: Date.now}
});


export default mongoose.models.Note || mongoose.model('Note', NoteSchema);