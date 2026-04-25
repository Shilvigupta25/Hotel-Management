const express = require("express");
const router = express.Router();


// Index Route
router.get("/listings", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({});
  console.log("LISTINGS",allListings);
  res.render("listings/index.ejs", { allListings });
}));

// New Route
router.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

// Show Route (safe version)
router.get("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);    
  if (!listing) {
    return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
}));
// Create Route
router.post(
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
router.get("/listings/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    return res.redirect("/listings");
  }
  res.render("listings/edit.ejs", { listing });
}));

// Update Route
router.put("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

// Delete Route
router.delete("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect("/listings");
}));

module.exports = routers;