
const express = require("express");
const mongoose = require("mongoose");

const Discussion = require("../models/Discussion");
const Story = require("../models/Story");
const { requireReader } = require("../middleware/readerAuth");

const router = express.Router();

// =====================================
// GET PUBLIC DISCUSSIONS FOR AN EPISODE
// =====================================

router.get("/:slug/discussions", async (req, res) => {
  try {
    const story = await Story.findOne({
      slug: req.params.slug,
      status: { $ne: "draft" },
    })
      .select("slug")
      .lean();

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Episode not found.",
      });
    }

    const discussions = await Discussion.find({
      storySlug: story.slug,
    })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: discussions.length,
      discussions,
    });
  } catch (error) {
    console.error("Could not retrieve discussions:", error);

    return res.status(500).json({
      success: false,
      message: "Could not retrieve episode discussions.",
    });
  }
});

// =====================================
// CREATE A PUBLIC COMMENT
// REGISTERED READERS ONLY
// =====================================

router.post("/:slug/discussions", requireReader, async (req, res) => {
  try {
    const { content } = req.body || {};

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required.",
      });
    }

    const cleanContent = content.trim();

    if (cleanContent.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comments cannot exceed 1000 characters.",
      });
    }

    const story = await Story.findOne({
      slug: req.params.slug,
      status: { $ne: "draft" },
    })
      .select("slug")
      .lean();

    if (!story) {
      return res.status(404).json({
        success: false,
        message: "Episode not found.",
      });
    }

    const discussion = await Discussion.create({
      storySlug: story.slug,
      userId: req.user._id,
      username: req.user.username,
      content: cleanContent,
    });

    return res.status(201).json({
      success: true,
      message: "Your comment has been posted.",
      discussion,
    });
  } catch (error) {
    console.error("Could not post comment:", error);

    return res.status(500).json({
      success: false,
      message: "Could not post your comment.",
    });
  }
});

// =====================================
// REPLY TO A COMMENT
// REGISTERED READERS ONLY
// =====================================

router.post(
  "/:slug/discussions/:discussionId/replies",
  requireReader,
  async (req, res) => {
    try {
      const { content } = req.body || {};
      const { slug, discussionId } = req.params;

      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Reply content is required.",
        });
      }

      const cleanContent = content.trim();

      if (cleanContent.length > 1000) {
        return res.status(400).json({
          success: false,
          message: "Replies cannot exceed 1000 characters.",
        });
      }

      if (!mongoose.isValidObjectId(discussionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid discussion ID.",
        });
      }

      const storyExists = await Story.exists({
        slug,
        status: { $ne: "draft" },
      });

      if (!storyExists) {
        return res.status(404).json({
          success: false,
          message: "Episode not found.",
        });
      }

      const discussion = await Discussion.findOne({
        _id: discussionId,
        storySlug: slug,
      });

      if (!discussion) {
        return res.status(404).json({
          success: false,
          message: "Discussion comment not found.",
        });
      }

      discussion.replies.push({
        userId: req.user._id,
        username: req.user.username,
        content: cleanContent,
      });

      await discussion.save();

      return res.status(201).json({
        success: true,
        message: "Your reply has been posted.",
        discussion,
      });
    } catch (error) {
      console.error("Could not post reply:", error);

      return res.status(500).json({
        success: false,
        message: "Could not post your reply.",
      });
    }
  }
);

// =====================================
// DELETE YOUR OWN COMMENT
// REGISTERED READERS ONLY
// =====================================

router.delete(
  "/:slug/discussions/:discussionId",
  requireReader,
  async (req, res) => {
    try {
      const { slug, discussionId } = req.params;

      if (!mongoose.isValidObjectId(discussionId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid discussion ID.",
        });
      }

      const discussion = await Discussion.findOneAndDelete({
        _id: discussionId,
        storySlug: slug,
        userId: req.user._id,
      });

      if (!discussion) {
        return res.status(404).json({
          success: false,
          message:
            "Comment not found or you are not allowed to delete it.",
        });
      }

      return res.json({
        success: true,
        message: "Your comment has been deleted.",
      });
    } catch (error) {
      console.error("Could not delete comment:", error);

      return res.status(500).json({
        success: false,
        message: "Could not delete your comment.",
      });
    }
  }
);

// =====================================
// DELETE YOUR OWN REPLY
// REGISTERED READERS ONLY
// =====================================

router.delete(
  "/:slug/discussions/:discussionId/replies/:replyId",
  requireReader,
  async (req, res) => {
    try {
      const { slug, discussionId, replyId } = req.params;

      if (
        !mongoose.isValidObjectId(discussionId) ||
        !mongoose.isValidObjectId(replyId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid discussion or reply ID.",
        });
      }

      const discussion = await Discussion.findOne({
        _id: discussionId,
        storySlug: slug,
      });

      if (!discussion) {
        return res.status(404).json({
          success: false,
          message: "Discussion comment not found.",
        });
      }

      const reply = discussion.replies.id(replyId);

      if (!reply || reply.userId.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message:
            "Reply not found or you are not allowed to delete it.",
        });
      }

      reply.deleteOne();

      await discussion.save();

      return res.json({
        success: true,
        message: "Your reply has been deleted.",
      });
    } catch (error) {
      console.error("Could not delete reply:", error);

      return res.status(500).json({
        success: false,
        message: "Could not delete your reply.",
      });
    }
  }
);

module.exports = router;
