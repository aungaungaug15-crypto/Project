const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: String, required: true },
  text: { type: String, required: true },
  receivedAt: { type: Date, default: Date.now }
});

const numberSchema = new mongoose.Schema({
  country: { type: String, required: true },
  countryCode: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  messages: [messageSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Number', numberSchema);
