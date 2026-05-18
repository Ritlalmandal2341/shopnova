/**
 * Builds MongoDB filter/sort/pagination query from request query params.
 * Supports: search, category, price range, rating, sort, pagination
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search() {
    const keyword = this.queryString.search
      ? { $text: { $search: this.queryString.search } }
      : {};
    this.query = this.query.find(keyword);
    return this;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excluded = ['search', 'sort', 'page', 'limit', 'fields'];
    excluded.forEach((key) => delete queryObj[key]);

    // Convert operators: gt -> $gt etc.
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, (match) => `$${match}`);
    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  paginate(defaultLimit = 12) {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || defaultLimit;
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }
}

module.exports = APIFeatures;
