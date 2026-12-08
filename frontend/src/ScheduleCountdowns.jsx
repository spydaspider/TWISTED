
import { useEffect, useState } from "react";

function formatCountdown(milliseconds) {
  if (milliseconds <= 0) {
    return "00d 00h 00m 00s";
  }

  const totalSeconds = Math.floor(milliseconds / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(days).padStart(2, "0")}d ${String(
    hours
  ).padStart(2, "0")}h ${String(minutes).padStart(
    2,
    "0"
  )}m ${String(seconds).padStart(2, "0")}s`;
}

function CountdownCard({ title, description, deadline, now, type }) {
  const deadlineTime = deadline
    ? new Date(deadline).getTime()
    : NaN;

  const validDeadline = Number.isFinite(deadlineTime);
  const remaining = validDeadline ? deadlineTime - now : null;
  const expired = validDeadline && remaining <= 0;

  let message = "";

  if (!validDeadline) {
    message = "Schedule information is not available yet.";
  } else if (type === "voting" && expired) {
    message = "Voting has closed. The results are being finalised.";
  } else if (type === "next" && expired) {
    message =
      "The expected time has arrived. The next episode is awaiting publication approval.";
  }

  return (
    <div
      style={{
        background: "#101827",
        border: "1px solid #26364d",
        borderRadius: "12px",
        padding: "20px",
        minWidth: 0,
      }}
    >
      <p
        style={{
          color: "#9caec5",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "1.5px",
          margin: "0 0 10px",
        }}
      >
        {title}
      </p>

      <div
        style={{
          color: expired ? "#a7b3c3" : "#ffffff",
          fontSize: "clamp(21px, 3vw, 28px)",
          fontWeight: 800,
          letterSpacing: "1px",
          fontVariantNumeric: "tabular-nums",
          overflowWrap: "anywhere",
          marginBottom: "9px",
        }}
      >
        {!validDeadline
          ? "--d --h --m --s"
          : expired
            ? "00d 00h 00m 00s"
            : formatCountdown(remaining)}
      </div>

      <p
        style={{
          color: "#a7b3c3",
          fontSize: "13px",
          lineHeight: 1.6,
          margin: 0,
        }}
      >
        {message || description}
      </p>

      {validDeadline && (
        <p
          style={{
            color: "#71839c",
            fontSize: "11px",
            margin: "12px 0 0",
          }}
        >
          {type === "voting" ? "Voting deadline: " : "Expected: "}
          {new Date(deadlineTime).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      )}
    </div>
  );
}

export default function ScheduleCountdowns({
  story,
  runoffActive,
  hasNextEpisode,
}) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  if (!story) return null;

  const showVotingCountdown =
    story.status === "voting" && !runoffActive;

  const showRunoffMessage = runoffActive;

  const showNextEpisodeCountdown =
    !hasNextEpisode && Boolean(story.nextEpisodeExpectedAt);

  const showVotingClosed =
    story.status === "completed" && !runoffActive;

  if (
    !showVotingCountdown &&
    !showRunoffMessage &&
    !showNextEpisodeCountdown &&
    !showVotingClosed
  ) {
    return null;
  }

  return (
    <section
      aria-label="Episode schedule"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
        gap: "14px",
        margin: "24px 0",
      }}
    >
      {showVotingCountdown && (
        <CountdownCard
          title="VOTING CLOSES IN"
          description="Time remaining for the community to vote on this episode."
          deadline={story.votingEndsAt}
          now={now}
          type="voting"
        />
      )}

      {showRunoffMessage && (
        <div
          style={{
            background: "#101827",
            border: "1px solid #8b6b36",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <p
            style={{
              color: "#e5b96b",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
              margin: "0 0 10px",
            }}
          >
            RUNOFF VOTING
          </p>

          <strong style={{ color: "#ffffff", fontSize: "20px" }}>
            Final decision in progress
          </strong>

          <p
            style={{
              color: "#a7b3c3",
              fontSize: "13px",
              lineHeight: 1.6,
              margin: "9px 0 0",
            }}
          >
            The community is choosing between the tied options.
            The runoff does not currently have a separate countdown.
          </p>
        </div>
      )}

      {showVotingClosed && (
        <div
          style={{
            background: "#101827",
            border: "1px solid #26364d",
            borderRadius: "12px",
            padding: "20px",
          }}
        >
          <p
            style={{
              color: "#9caec5",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
              margin: "0 0 10px",
            }}
          >
            VOTING STATUS
          </p>

          <strong style={{ color: "#ffffff", fontSize: "20px" }}>
            Voting has closed
          </strong>

          <p
            style={{
              color: "#a7b3c3",
              fontSize: "13px",
              lineHeight: 1.6,
              margin: "9px 0 0",
            }}
          >
            The voting round is complete. Check the results for
            the community's decision.
          </p>
        </div>
      )}

      {showNextEpisodeCountdown && (
        <CountdownCard
          title="NEXT EPISODE EXPECTED IN"
          description="Expected time until the next episode is due."
          deadline={story.nextEpisodeExpectedAt}
          now={now}
          type="next"
        />
      )}
    </section>
  );
}
