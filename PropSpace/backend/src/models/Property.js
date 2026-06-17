import mongoose from 'mongoose';

export const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];
export const LISTING_PURPOSES = ['rent', 'sale'];

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    purpose: {
      type: String,
      enum: LISTING_PURPOSES,
      default: 'rent',
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      required: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    // Reference linking a listing to the user account that authored it.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Indexes that back the public search/filter queries.
propertySchema.index({ city: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ title: 'text', description: 'text' });

propertySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    delete ret._id;
    return ret;
  },
});

export const Property = mongoose.model('Property', propertySchema);
