import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  pricePerKg: {
    type: Number,
    required: true,
    default: 0,
  },
  kg: {
    type: Number,
    required: true,
    default: 0,
  },
  payment: {
    type: Number,
    required: true,
    default: 0,
  },
  paymentMethod: {
    type: String,
    enum: ['efectivo', 'cheque', 'transferencia'],
    required: false, // It's good practice to set this for new fields
  },
}, { timestamps: true });

const Sale = mongoose.model('Sale', saleSchema);

export default Sale;
