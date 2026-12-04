import mongoose from 'mongoose';

// Define the password reset schema
const passwordResetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },

    otpHash: {
      type: String,
      default: null,
      select: false
    },

    otpAttempts: {
      type: Number,
      default: 0,
      min: 0
    },

    otpSentAt: {
      type: Date,
      required: true
    },

    resetTokenHash: {
      type: String,
      default: null,
      select: false
    },

    expiresAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Automatically delete expired password reset requests
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Create the password reset model
const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);

export default PasswordReset;
