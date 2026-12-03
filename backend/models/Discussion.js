
const mongoose = require("mongoose");

const replySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    username: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const discussionSchema = new mongoose.Schema(
  {
    // The episode this discussion belongs to.
    storySlug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // The reader who created the comment.
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Keep the username as it appeared when posted.
    username: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    // Replies belonging to this comment.
    replies: {
      type: [replySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve episode discussions in chronological order.
discussionSchema.index({
  storySlug: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Discussion", discussionSchema);
