const Listing=require("../models/listing");
const { listingSchema } = require('../schema.js'); // Adjust path as needed
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken="pk.eyJ1Ijoic2Fuc2thcnBhbmRleSIsImEiOiJjbWR0aTBpaTIwN3cyMmtxd2JqdTAxdXQyIn0.j1Vi6AyiVgGRHkKQ0wa-Jw"
const geoCodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index=async (req,res)=>{
    const allListings = await Listing.find({});
        res.render("listings/index.ejs",{allListings});
    };

module.exports.renderNewForm= (req,res)=>{
    console.log(req.user);
    res.render("listings/new.ejs", )
}

// module.exports.showListing=async (req,res)=>{
//     let {id}=req.params;
//     const listing = await Listing.findById(id)
//     .populate({
//         path:"reviews",
//         populate:{
//             path:"author",
//         }
//     }).
//     populate("owner");
//     if(!listing){
//         req.flash("error","Listing you requested for does not exist");
//         res.redirect("/listing");
//     }
//     res.render("listings/show.ejs",{listing,currUser: req.user});
// }


module.exports.showListing = async (req, res) => {
    try {
        let { id } = req.params;
        const listing = await Listing.findById(id)
            .populate({
                path: "reviews",
                populate: {
                    path: "author",
                }
            })
            .populate("owner");
        
        console.log("Listing found:", listing);
        console.log("Current user:", req.user);
        console.log("Listing owner:", listing ? listing.owner : "No listing");
        
        if (!listing) {
            req.flash("error", "Listing you requested for does not exist");
            return res.redirect("/listings"); // Note: should be "/listings" not "/listing"
        }
        
        res.render("listings/show.ejs", { listing, currUser: req.user });
    } catch (error) {
        console.error("Error in showListing:", error);
        req.flash("error", "Something went wrong!");
        res.redirect("/listings");
    }
};


// module.exports.createListing = async (req, res) => {
//     const { listing } = req.body;
//     const newListing = new Listing(listing); // Create instance from form data
//     // Set image from Cloudinary
//     newListing.image = {
//         url: req.file.path,
//         filename: req.file.filename
//     };
//     // Set owner
//     newListing.owner = req.user._id;
//     await newListing.save();
//     req.flash("success", "New Listing created");
//     res.redirect("/listings");
//     console.log("Current User:", req.user);

// };

module.exports.createListing = async (req, res) => {
    try {
        // 🔍 Debug: Check if user is properly authenticated
        let response=await geoCodingClient
            .forwardGeocode({
                query:req.body.listing.location,
                limit:2,
            })
            .send();
        let url = req.file.path;
        let filename = req.file.filename;

        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = { url, filename };
        newListing.geometry=response.body.features[0].geometry;

        // 🔍 Debug: Check the listing before saving
        console.log("New listing before save:", newListing);
        
        let savedListing = await newListing.save();
        
        // 🔍 Debug: Check the saved listing
        console.log("Saved listing:", newListing);
        
        req.flash("success", "New Listing created");
        res.redirect("/listings");
    } catch (error) {
        console.error("Error creating listing:", error);
        req.flash("error", "Failed to create listing");
        res.redirect("/listings/new");
    }
};

module.exports.renderEditForm=async (req,res)=>{
    let {id}=req.params;
    const listing = await Listing.findById(id);

    let originalImageUrl = listing.image.url;
    originalImageUrl.replace("/upload", "/upload/w_250");



    res.render("listings/edit.ejs",{listing,originalImageUrl});
}

module.exports.updateListing=async (req,res)=>{
    let {id}=req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing}); 

    if(typeof req.file !== "undefined"){
        let url=req.file.path;
        let filename=req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }
    req.flash("success","Listing updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing=async (req,res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success"," Listing deleted");
    res.redirect("/listings"); 
}

module.exports.updateAllAuthors = async (req, res) => {
    try {
        const result = await Listing.updateMany(
            { author: "unknown" }, // Find all listings where author is "unknown"
            { $set: { author: "Sanskar Pandey" } } // Update author to "Sanskar Pandey"
        );
        
        console.log(`Updated ${result.modifiedCount} listings`);
        req.flash("success", `Updated ${result.modifiedCount} listings with new author`);
        res.redirect("/listings");
    } catch (error) {
        console.error("Error updating authors:", error);
        req.flash("error", "Failed to update authors");
        res.redirect("/listings");
    }
}