// controllers/urlController.js - URL shortening logic
const { nanoid } = require('nanoid');
const QRCode = require('qrcode');
const { validationResult } = require('express-validator');
const Url = require('../models/Url');
const Analytics = require('../models/Analytics');

// Helper: Generate QR Code as base64
const generateQRCode = async (url) => {
  try {
    return await QRCode.toDataURL(url, { width: 200, margin: 2 });
  } catch {
    return null;
  }
};

// Helper: Validate URL format
const isValidUrl = (string) => {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
};

// @desc    Create short URL
// @route   POST /api/url/create
// @access  Private
const createUrl = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { originalUrl, customAlias, expiryDate } = req.body;

    // Validate URL format
    if (!isValidUrl(originalUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid URL format' });
    }

    // Check custom alias availability
    let shortCode;
    if (customAlias) {
      const aliasExists = await Url.findOne({ shortCode: customAlias });
      if (aliasExists) {
        return res.status(400).json({ success: false, message: 'Custom alias already taken' });
      }
      shortCode = customAlias;
    } else {
      // Generate unique 7-char short code
      shortCode = nanoid(7);
      // Ensure uniqueness (rare but possible)
      while (await Url.findOne({ shortCode })) {
        shortCode = nanoid(7);
      }
    }

    const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

    // Generate QR code
    const qrCode = await generateQRCode(shortUrl);

    // Create URL document
    const url = await Url.create({
      userId: req.user._id,
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      qrCode,
      expiryDate: expiryDate || null,
    });

    res.status(201).json({
      success: true,
      message: 'Short URL created successfully',
      url: {
        ...url.toObject(),
        shortUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all URLs for logged-in user
// @route   GET /api/url/all
// @access  Private
const getAllUrls = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Build search query
    const query = { userId: req.user._id };
    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
      ];
    }

    const [urls, total] = await Promise.all([
      Url.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Url.countDocuments(query),
    ]);

    // Add full short URL to each result
    const urlsWithShortUrl = urls.map((url) => ({
      ...url.toObject(),
      shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
    }));

    res.status(200).json({
      success: true,
      urls: urlsWithShortUrl,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update URL
// @route   PUT /api/url/:id
// @access  Private
const updateUrl = async (req, res, next) => {
  try {
    const { originalUrl, expiryDate } = req.body;

    const url = await Url.findOne({ _id: req.params.id, userId: req.user._id });
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    if (originalUrl && !isValidUrl(originalUrl)) {
      return res.status(400).json({ success: false, message: 'Invalid URL format' });
    }

    if (originalUrl) url.originalUrl = originalUrl;
    if (expiryDate !== undefined) url.expiryDate = expiryDate || null;

    // Regenerate QR code if URL changed
    if (originalUrl) {
      const shortUrl = `${process.env.BASE_URL}/${url.shortCode}`;
      url.qrCode = await generateQRCode(shortUrl);
    }

    await url.save();

    res.status(200).json({
      success: true,
      message: 'URL updated successfully',
      url: { ...url.toObject(), shortUrl: `${process.env.BASE_URL}/${url.shortCode}` },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete URL
// @route   DELETE /api/url/:id
// @access  Private
const deleteUrl = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, userId: req.user._id });
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    // Delete associated analytics
    await Analytics.deleteMany({ urlId: url._id });
    await Url.findByIdAndDelete(url._id);

    res.status(200).json({ success: true, message: 'URL deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Redirect short URL to original URL
// @route   GET /:shortCode
// @access  Public
const redirectUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode, isActive: true });
    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' });
    }

    // Check expiry
    if (url.expiryDate && new Date() > new Date(url.expiryDate)) {
      return res.status(410).json({ success: false, message: 'This link has expired' });
    }

    // Parse user agent for device/browser info
    const UAParser = require('ua-parser-js');
    const parser = new UAParser(req.headers['user-agent']);
    const uaResult = parser.getResult();

    // Store analytics data
    await Analytics.create({
      urlId: url._id,
      device: uaResult.device.type || 'desktop',
      browser: uaResult.browser.name || 'Unknown',
      os: uaResult.os.name || 'Unknown',
      ipAddress: req.ip || req.connection.remoteAddress || 'Unknown',
      referrer: req.headers.referer || 'Direct',
    });

    // Update click count and last visited
    await Url.findByIdAndUpdate(url._id, {
      $inc: { clicks: 1 },
      lastVisited: new Date(),
    });

    // Redirect to original URL
    return res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk create URLs from CSV data
// @route   POST /api/url/bulk
// @access  Private
const bulkCreateUrls = async (req, res, next) => {
  try {
    const { urls } = req.body;
    if (!Array.isArray(urls) || urls.length === 0) {
      return res.status(400).json({ success: false, message: 'URLs array is required' });
    }

    const results = [];
    for (const originalUrl of urls) {
      if (!isValidUrl(originalUrl)) {
        results.push({ originalUrl, success: false, message: 'Invalid URL' });
        continue;
      }
      const shortCode = nanoid(7);
      const shortUrl = `${process.env.BASE_URL}/${shortCode}`;
      const qrCode = await generateQRCode(shortUrl);
      const url = await Url.create({ userId: req.user._id, originalUrl, shortCode, qrCode });
      results.push({ originalUrl, shortUrl, shortCode, success: true, id: url._id });
    }

    res.status(201).json({ success: true, results });
  } catch (error) {
    next(error);
  }
};

module.exports = { createUrl, getAllUrls, updateUrl, deleteUrl, redirectUrl, bulkCreateUrls };
