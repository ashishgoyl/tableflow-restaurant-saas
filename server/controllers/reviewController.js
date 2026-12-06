const createReview = async (req, res, next) => {
  try {
    const {
      restaurantSlug,
      tableNumber,
      customerName,
      isAnonymous,
      overallRating,
      foodRating,
      serviceRating,
      ambienceRating,
      comments
    } = req.body;

    const { Restaurant, Table, Review } = req.app.get('models');

    const restaurant = await Restaurant.findOne({ where: { slug: restaurantSlug.toLowerCase() } });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    let tableId = null;
    if (tableNumber) {
      const table = await Table.findOne({ where: { restaurantId: restaurant.id, tableNumber } });
      if (table) tableId = table.id;
    }

    const review = await Review.create({
      id: 'rev_' + Date.now(),
      restaurantId: restaurant.id,
      tableId,
      customerName: isAnonymous ? 'Anonymous Guest' : (customerName || 'Guest Customer'),
      isAnonymous: !!isAnonymous,
      overallRating: parseInt(overallRating || 5),
      foodRating: foodRating ? parseInt(foodRating) : null,
      serviceRating: serviceRating ? parseInt(serviceRating) : null,
      ambienceRating: ambienceRating ? parseInt(ambienceRating) : null,
      comments: comments || null
    });

    res.status(201).json({ success: true, message: 'Thank you for your valuable feedback!', review });
  } catch (err) {
    next(err);
  }
};

const getReviews = async (req, res, next) => {
  try {
    const restaurantId = req.tenantId || req.query.restaurantId;
    const { Review } = req.app.get('models');

    const reviews = await Review.findAll({
      where: { restaurantId },
      order: [['createdAt', 'DESC']]
    });

    let avgOverall = 0;
    let avgFood = 0;
    let avgService = 0;
    let avgAmbience = 0;

    if (reviews.length > 0) {
      avgOverall = (reviews.reduce((acc, r) => acc + (r.overallRating || 0), 0) / reviews.length).toFixed(1);
      avgFood = (reviews.reduce((acc, r) => acc + (r.foodRating || r.overallRating || 0), 0) / reviews.length).toFixed(1);
      avgService = (reviews.reduce((acc, r) => acc + (r.serviceRating || r.overallRating || 0), 0) / reviews.length).toFixed(1);
      avgAmbience = (reviews.reduce((acc, r) => acc + (r.ambienceRating || r.overallRating || 0), 0) / reviews.length).toFixed(1);
    }

    res.json({
      success: true,
      stats: {
        totalReviews: reviews.length,
        avgOverall,
        avgFood,
        avgService,
        avgAmbience
      },
      reviews
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReview,
  getReviews
};
