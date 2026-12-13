
import { useCallback, useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getUserId(user) {
  return String(user?._id || user?.id || "");
}

export default function DiscussionSection({
  episodeSlug,
  user,
  authChecked,
  onLogin,
}) {
  const [discussions, setDiscussions] = useState([]);
  const [content, setContent] = useState("");
  const [replyContent, setReplyContent] = useState({});
  const [replyingTo, setReplyingTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const readerId = getUserId(user);

  const loadDiscussions = useCallback(async () => {
    if (!episodeSlug) return;

    try {
      const response = await fetch(
        `${API_URL}/stories/${episodeSlug}/discussions`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not load discussions."
        );
      }

      setDiscussions(
        Array.isArray(data.discussions)
          ? data.discussions
          : []
      );

      setError("");
    } catch (err) {
      setError(
        err.message || "Could not load the discussion."
      );
    } finally {
      setLoading(false);
    }
  }, [episodeSlug]);

  // Load discussions whenever the selected episode changes.
  useEffect(() => {
    setDiscussions([]);
    setContent("");
    setReplyContent({});
    setReplyingTo("");
    setLoading(true);
    setError("");
    setNotice("");

    loadDiscussions();

    const intervalId = window.setInterval(
      loadDiscussions,
      10000
    );

    return () => {
      window.clearInterval(intervalId);
    };
  }, [loadDiscussions]);

  async function handleCommentSubmit(event) {
    event.preventDefault();

    if (!user) {
      onLogin?.();
      return;
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setError("Please write something before posting.");
      return;
    }

    if (trimmedContent.length > 1000) {
      setError("Your comment cannot exceed 1,000 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setNotice("");

      const response = await fetch(
        `${API_URL}/stories/${episodeSlug}/discussions`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: trimmedContent,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        onLogin?.();
        throw new Error("Please log in to join the discussion.");
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Your comment could not be posted."
        );
      }

      setContent("");
      setNotice("Your comment has been posted.");

      await loadDiscussions();
    } catch (err) {
      setError(
        err.message || "Something went wrong while posting."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReplySubmit(event, discussionId) {
    event.preventDefault();

    if (!user) {
      onLogin?.();
      return;
    }

    const trimmedContent = (
      replyContent[discussionId] || ""
    ).trim();

    if (!trimmedContent) {
      setError("Please write a reply before submitting.");
      return;
    }

    if (trimmedContent.length > 1000) {
      setError("Your reply cannot exceed 1,000 characters.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setNotice("");

      const response = await fetch(
        `${API_URL}/stories/${episodeSlug}/discussions/${discussionId}/replies`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: trimmedContent,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        onLogin?.();
        throw new Error("Please log in to reply.");
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Your reply could not be posted."
        );
      }

      setReplyContent((previous) => ({
        ...previous,
        [discussionId]: "",
      }));

      setReplyingTo("");
      setNotice("Your reply has been posted.");

      await loadDiscussions();
    } catch (err) {
      setError(
        err.message || "Something went wrong while replying."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(discussionId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment and its replies?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await fetch(
        `${API_URL}/stories/${episodeSlug}/discussions/${discussionId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not delete this comment."
        );
      }

      setNotice("Comment deleted.");
      await loadDiscussions();
    } catch (err) {
      setError(err.message || "Could not delete this comment.");
    }
  }

  async function handleDeleteReply(discussionId, replyId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reply?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setNotice("");

      const response = await fetch(
        `${API_URL}/stories/${episodeSlug}/discussions/${discussionId}/replies/${replyId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not delete this reply."
        );
      }

      setNotice("Reply deleted.");
      await loadDiscussions();
    } catch (err) {
      setError(err.message || "Could not delete this reply.");
    }
  }

  return (
    <section className="discussion-section">
      <div className="discussion-heading">
        <div>
          <p className="eyebrow">THE COMMUNITY SPEAKS</p>
          <h2>JOIN THE DISCUSSION.</h2>
          <p>
            Share your theories, discuss the choices and see
            what other readers think about this episode.
          </p>
        </div>

        <div className="discussion-count">
          {discussions.length}{" "}
          {discussions.length === 1 ? "COMMENT" : "COMMENTS"}
        </div>
      </div>

      {error && (
        <p className="discussion-message error" role="alert">
          {error}
        </p>
      )}

      {notice && (
        <p className="discussion-message success" role="status">
          {notice}
        </p>
      )}

      <form
        className="discussion-form"
        onSubmit={handleCommentSubmit}
      >
        <label htmlFor="discussion-comment">
          YOUR THOUGHTS
        </label>

        <textarea
          id="discussion-comment"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="What do you think about this episode?"
          maxLength={1000}
          rows={4}
          disabled={!authChecked || submitting}
        />

        <div className="discussion-form-footer">
          <span>{content.length}/1000 characters</span>

          {user ? (
            <button
              type="submit"
              className="discussion-submit"
              disabled={submitting || !content.trim()}
            >
              {submitting ? "POSTING..." : "POST COMMENT →"}
            </button>
          ) : (
            <button
              type="button"
              className="discussion-submit"
              onClick={onLogin}
              disabled={!authChecked}
            >
              LOG IN TO COMMENT →
            </button>
          )}
        </div>
      </form>

      <div className="discussion-list">
        {loading ? (
          <p className="discussion-empty">
            Loading community discussions...
          </p>
        ) : discussions.length === 0 ? (
          <div className="discussion-empty">
            <h3>BE THE FIRST TO SPEAK.</h3>
            <p>
              No one has commented on this episode yet.
              Start the conversation.
            </p>
          </div>
        ) : (
          discussions.map((discussion) => (
            <article
              className="discussion-comment"
              key={discussion._id}
            >
              <div className="discussion-comment-header">
                <div className="discussion-avatar">
                  {(discussion.username || "R")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="discussion-author">
                  <strong>
                    {discussion.username || "Reader"}
                  </strong>

                  <span>
                    {formatDate(discussion.createdAt)}
                  </span>
                </div>

                {readerId &&
                  String(discussion.userId) === readerId && (
                    <button
                      type="button"
                      className="discussion-delete"
                      onClick={() =>
                        handleDeleteComment(discussion._id)
                      }
                    >
                      DELETE
                    </button>
                  )}
              </div>

              <p className="discussion-comment-content">
                {discussion.content}
              </p>

              <div className="discussion-actions">
                {user ? (
                  <button
                    type="button"
                    onClick={() =>
                      setReplyingTo(
                        replyingTo === discussion._id
                          ? ""
                          : discussion._id
                      )
                    }
                  >
                    {replyingTo === discussion._id
                      ? "CANCEL REPLY"
                      : "REPLY"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onLogin}
                  >
                    LOG IN TO REPLY
                  </button>
                )}

                <span>
                  {(discussion.replies || []).length}{" "}
                  {(discussion.replies || []).length === 1
                    ? "REPLY"
                    : "REPLIES"}
                </span>
              </div>

              {replyingTo === discussion._id && (
                <form
                  className="discussion-reply-form"
                  onSubmit={(event) =>
                    handleReplySubmit(event, discussion._id)
                  }
                >
                  <textarea
                    value={replyContent[discussion._id] || ""}
                    onChange={(event) =>
                      setReplyContent((previous) => ({
                        ...previous,
                        [discussion._id]: event.target.value,
                      }))
                    }
                    placeholder="Write your reply..."
                    maxLength={1000}
                    rows={3}
                  />

                  <div className="discussion-form-footer">
                    <span>
                      {(replyContent[discussion._id] || "").length}/1000
                    </span>

                    <button
                      type="submit"
                      className="discussion-submit"
                      disabled={
                        submitting ||
                        !(replyContent[discussion._id] || "").trim()
                      }
                    >
                      POST REPLY →
                    </button>
                  </div>
                </form>
              )}

              {(discussion.replies || []).length > 0 && (
                <div className="discussion-replies">
                  {discussion.replies.map((reply) => (
                    <div
                      className="discussion-reply"
                      key={reply._id}
                    >
                      <div className="discussion-comment-header">
                        <div className="discussion-avatar reply-avatar">
                          {(reply.username || "R")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="discussion-author">
                          <strong>
                            {reply.username || "Reader"}
                          </strong>

                          <span>
                            {formatDate(reply.createdAt)}
                          </span>
                        </div>

                        {readerId &&
                          String(reply.userId) === readerId && (
                            <button
                              type="button"
                              className="discussion-delete"
                              onClick={() =>
                                handleDeleteReply(
                                  discussion._id,
                                  reply._id
                                )
                              }
                            >
                              DELETE
                            </button>
                          )}
                      </div>

                      <p className="discussion-comment-content">
                        {reply.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
