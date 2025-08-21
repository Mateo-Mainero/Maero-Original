import mongoose from 'mongoose';

const approvalSchema = new mongoose.Schema({
  repartidor: {
    type: String,
    required: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Client',
  },
  amount: {
    type: Number,
    required: true,
  },
  weight: {
    type: Number,
    required: false,
  },
  date: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  imageUrl: {
    type: String,
    required: false,
  },
  paymentMethod: {
    type: String,
    enum: ['efectivo', 'cheque', 'transferencia'],
    required: false
  },
}, { timestamps: true });

const Approval = mongoose.model('Approval', approvalSchema);

export default Approval;
