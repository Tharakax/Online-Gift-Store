const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true, default: 0 }
}, { _id: false });

const occasionSchema = new mongoose.Schema({
    occasion: {
        type: String,
        enum: [
            "Birthday",
            "Anniversary",
            "Wedding",
            "ValentinesDay",
            "MothersDay",
            "FathersDay",
            "OfficeGifts",

        ],
        required: true
    },
    basePrice: {
        type: Number,
        default: 0
    },

    birthdayItems: { type: [itemSchema], default: [] },
    anniversaryItems: { type: [itemSchema], default: [] },
    weddingItems: { type: [itemSchema], default: [] },
    valentinesDayItems: { type: [itemSchema], default: [] },
    mothersDayItems: { type: [itemSchema], default: [] },
    fathersDayItems: { type: [itemSchema], default: [] },
    officeGiftItems: { type: [itemSchema], default: [] }

}, { timestamps: true });

module.exports = mongoose.model("Occasion", occasionSchema);
