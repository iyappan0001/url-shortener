// models/Url.js - URL schema definition
const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalUrl: {
      type: String,
      required: [true, 'Original URL is required'],
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customAlias: {
      type: String,
      trim: true,
      default: null,
    },
    qrCode: {
      type: String, // Base64 encoded QR code image
      default: null,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    expiryDate: {
      type: Date,
      default: null, // null means no expiry
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastVisited: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Index for faster lookups
urlSchema.index({ shortCode: 1 });
urlSchema.index({ userId: 1 });

module.exports = mongoose.model('Url', urlSchema);
