const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    numberId: { type: mongoose.Schema.Types.ObjectId, ref: 'PhoneNumber', required: true },
    sender: { type: String, required: true },
    text: { type: String, required: true },
    receivedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', messageSchema);
