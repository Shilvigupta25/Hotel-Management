const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

// Database connection
main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

// ENGINE FIRST
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// Home route
app.get("/", (req, res) => {
  res.render("home");
});

// Index Route
app.get("/listings", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({});
  console.log("LISTINGS",allListings);
  res.render("listings/index.ejs", { allListings });
}));

// New Route
app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

// Show Route (safe version)
app.get("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");    
  if (!listing) {
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
}));

// // Create Route
// app.post("/listings", wrapAsync(req, res, next) => {
//  const newListing = new Listing(req.body.listing);
//   await newListing.save();
//   res.redirect("/listings");
// });
// Create Route
app.post(
  "/listings",
  wrapAsync(async (req, res,) => {
    if(!req.body.listing){
      throw new ExpressError(400,"Send valid data for listing");
    }
    const newListing = new Listing(req.body.listing);
    if(!newListing.description) {
      throw new ExpressError(400,"Description is missing!");
    }
    await newListing.save();
    res.redirect("/listings");
  })
);


// Edit Route
app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing });
}));

// Update Route
app.put("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

// Delete Route
app.delete("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect("/listings");
}));
//review
//post route
app.post("/listings/:id/reviews" , wrapAsync(async(req, res) =>{
let listing = await Listing.findById(req.params.id);
let newReview = new Review(req.body.review);

listing.reviews.push(newReview);

await newReview.save();
await listing.save();

res.redirect(`/listings/${listing._id}`);

}));
//delete 

app.delete("/listings/:id/reviews/:reviewId",
   wrapAsync(async (req,res) => {
  let {id, reviewId} = req.params;
  await Listing.findByIdAndUpdate(id,{ $pull: { reviews: reviewId },});
await Review.findByIdAndDelete(reviewId);
res.redirect(`/listings/${id}`);

}));

// error
// app.all("*",(req, res, next)=>{
//   next(new ExpressError(404,"Page Not Found!"));
// });
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found!"));
});


app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render("error.ejs",{message});
  // res.status(statusCode).send(message);
});


// Server
app.listen(8080, () => {
  console.log("server is listening on port 8080");
});
