import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true, // Elimina espacios en blanco al principio y al final
  },
}, {
  timestamps: true, // Añade automáticamente los campos createdAt y updatedAt
});

const Folder = mongoose.model('Folder', folderSchema);

export default Folder;
