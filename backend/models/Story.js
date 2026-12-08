
const mongoose = require("mongoose");

const choiceSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    votes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const voterSchema = new mongoose.Schema(
  {
    voterId: {
      type: String,
      required: true,
    },
    choiceId: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const storySchema = new mongoose.Schema(
  {
    // =====================================
    // STORY IDENTIFICATION
    // =====================================

    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    seriesSlug: {
      type: String,
      index: true,
    },

    plannedEpisodes: {
      type: Number,
      default: 8,
      min: 1,
    },

    isFinale: {
      type: Boolean,
      default: false,
    },

    seriesCompleted: {
      type: Boolean,
      default: false,
    },

    seriesCompletedAt: {
      type: Date,
      default: null,
    },

    previousEpisodeSlug: {
      type: String,
      default: null,
    },

    basedOnChoiceId: {
      type: String,
      default: null,
    },

    basedOnChoiceTitle: {
      type: String,
      default: null,
    },

    // =====================================
    // EPISODE DETAILS
    // =====================================

    title: {
      type: String,
      required: true,
    },

    genre: {
      type: String,
      required: true,
    },

    episode: {
      type: Number,
      default: 1,
      min: 1,
    },

    description: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      default: "",
    },

    // =====================================
    // PUBLICATION STATUS
    // =====================================

    status: {
      type: String,
      enum: ["draft", "voting", "completed"],
      default: "draft",
    },

    // =====================================
    // PUBLICATION AND VOTING SCHEDULE
    // =====================================

    publishedAt: {
      type: Date,
      default: null,
    },

    // Original voting closes 48 hours after publication.
    votingEndsAt: {
      type: Date,
      default: null,
    },

    // Expected next episode publication is 72 hours
    // after the current episode is published.
    nextEpisodeExpectedAt: {
      type: Date,
      default: null,
    },

    // =====================================
    // ORIGINAL VOTING ROUND
    // =====================================

    choices: {
      type: [choiceSchema],
      default: [],
    },

    voters: {
      type: [voterSchema],
      default: [],
    },

    winningChoiceId: {
      type: String,
      default: null,
    },

    tiedChoiceIds: {
      type: [String],
      default: [],
    },

    // =====================================
    // RUNOFF VOTING ROUND
    // =====================================

    runoffStatus: {
      type: String,
      enum: ["not_started", "voting", "completed"],
      default: "not_started",
    },

    runoffChoices: {
      type: [choiceSchema],
      default: [],
    },

    runoffVoters: {
      type: [voterSchema],
      default: [],
    },

    runoffWinningChoiceId: {
      type: String,
      default: null,
    },

    runoffTiedChoiceIds: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Story", storySchema);
