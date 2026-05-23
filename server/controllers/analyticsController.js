// controllers/analyticsController.js - Analytics tracking and reporting
const Analytics = require('../models/Analytics');
const Url = require('../models/Url');

// @desc    Get analytics for a specific URL
// @route   GET /api/analytics/:id
// @access  Private
const getAnalytics = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, userId: req.user._id });
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    // Get all analytics for this URL
    const analytics = await Analytics.find({ urlId: url._id })
      .sort({ timestamp: -1 })
      .limit(100);

    // Aggregate browser stats
    const browserStats = await Analytics.aggregate([
      { $match: { urlId: url._id } },
      { $group: { _id: '$browser', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Aggregate device stats
    const deviceStats = await Analytics.aggregate([
      { $match: { urlId: url._id } },
      { $group: { _id: '$device', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Aggregate OS stats
    const osStats = await Analytics.aggregate([
      { $match: { urlId: url._id } },
      { $group: { _id: '$os', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent 10 visits
    const recentVisits = analytics.slice(0, 10);

    res.status(200).json({
      success: true,
      url: {
        ...url.toObject(),
        shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
      },
      totalClicks: url.clicks,
      browserStats,
      deviceStats,
      osStats,
      recentVisits,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get daily click trends for a URL
// @route   GET /api/analytics/trends/:id
// @access  Private
const getTrends = async (req, res, next) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, userId: req.user._id });
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found' });
    }

    // Get last 30 days of click data
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trends = await Analytics.aggregate([
      {
        $match: {
          urlId: url._id,
          timestamp: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    // Format trends data for chart
    const formattedTrends = trends.map((item) => ({
      date: `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`,
      clicks: item.count,
    }));

    res.status(200).json({
      success: true,
      trends: formattedTrends,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get overview analytics for all user URLs
// @route   GET /api/analytics/overview
// @access  Private
const getOverview = async (req, res, next) => {
  try {
    const userUrls = await Url.find({ userId: req.user._id });
    const urlIds = userUrls.map((url) => url._id);

    const totalClicks = userUrls.reduce((sum, url) => sum + url.clicks, 0);
    const totalUrls = userUrls.length;

    // Top performing URLs
    const topUrls = userUrls
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5)
      .map((url) => ({
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        clicks: url.clicks,
        shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
      }));

    // Last 7 days overall trend
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentTrend = await Analytics.aggregate([
      {
        $match: {
          urlId: { $in: urlIds },
          timestamp: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
    ]);

    const formattedTrend = recentTrend.map((item) => ({
      date: `${item._id.year}-${String(item._id.month).padStart(2, '0')}-${String(item._id.day).padStart(2, '0')}`,
      clicks: item.count,
    }));

    res.status(200).json({
      success: true,
      overview: {
        totalUrls,
        totalClicks,
        topUrls,
        recentTrend: formattedTrend,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics, getTrends, getOverview };
