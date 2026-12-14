export interface MyRatingsStatistic {
  ratingsCount: number
  // Average of the ratings the user gave, not of the routes' overall ratings
  myRatingAverage: number | null
}
