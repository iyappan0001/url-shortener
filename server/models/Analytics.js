// models/Analytics.js - Analytics schema for tracking clicks
const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    urlId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Url',
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    device: {
      type: String,
      default: 'Unknown',
    },
    browser: {
      type: String,
      default: 'Unknown',
    },
    os: {
      type: String,
      default: 'Unknown',
    },
    ipAddress: {
      type: String,
      default: 'Unknown',
    },
    location: {
      country: { type: String, default: 'Unknown' },
      city: { type: String, default: 'Unknown' },
    },
    referrer: {
      type: String,
      default: 'Direct',
    },
  },
  { timestamps: true }
);

// Index for faster analytics queries
analyticsSchema.index({ urlId: 1, timestamp: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
