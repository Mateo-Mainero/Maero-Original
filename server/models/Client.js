import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Folder', // Crea una referencia al modelo Folder
  },
  taxStatus: {
    type: String,
    required: true,
    enum: ['Responsable Inscripto', 'Monotributista', 'Exento', 'Consumidor Final'],
  },
  address: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  pricePerKg: {
    type: Number,
    default: 0,
    min: 0,
  },
}, { timestamps: true });

const Client = mongoose.model('Client', clientSchema);

export default Client;
