import React from "react";
import { Interaction } from "../types";

type InteractionHistoryProps = {
  interactions: Interaction[];
};

function InteractionHistory({ interactions }: InteractionHistoryProps) {
  return (
    <section className="xai-card">
      <h2 className="xai-title">Interaction History</h2>
      <div className="xai-interaction-history">
        {interactions.length === 0 ? (
          <div>No interactions yet.</div>
        ) : (
          interactions.map((it, i) => (
            <div key={i} className="xai-interaction">
              <b
                className={
                  it.role === "assistant"
                    ? "xai-interaction-role-assistant"
                    : "xai-interaction-role-user"
                }
              >
                {it.role}:
              </b>{" "}
              <span style={{ marginRight: 32 }}>{it.content}</span>
              <div
                className="xai-interaction-date"
                style={{ marginTop: 8, color: "red" }}
              >
                {new Date(it.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default InteractionHistory;
