import mongoose from 'mongoose';

// Define the refresh session schema
const refreshSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    tokenHash: {
      type: String,
      required: true,
      select: false
    },

    expiresAt: {
      type: Date,
      required: true
    },

    revokedAt: {
      type: Date,
      default: null
    },
    previousTokenHash: {
      type: String,
      default: null,
      select: false
    },

    rotationGraceUntil: {
      type: Date,
      default: null
    },

    rotationResult: {
      type: String,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Create the refresh session model
const RefreshSession = mongoose.model('RefreshSession', refreshSessionSchema);

export default RefreshSession;
