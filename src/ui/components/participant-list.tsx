"use client";

import { Button } from "./button";

type ParticipantItem = {
  id: string;
  label: string;
  detail?: string;
};

type ParticipantListProps = {
  items: readonly ParticipantItem[];
  moveUpLabel: (participant: string) => string;
  moveDownLabel: (participant: string) => string;
  moveUpText: string;
  moveDownText: string;
  onMove: (id: string, direction: "up" | "down") => void;
};

export function ParticipantList({
  items,
  moveDownLabel,
  moveDownText,
  moveUpLabel,
  moveUpText,
  onMove,
}: ParticipantListProps) {
  return (
    <ol className="participant-list">
      {items.map((item, index) => (
        <li className="participant-list__item" key={item.id}>
          <div className="participant-list__identity">
            <span className="participant-list__name">{item.label}</span>
            {item.detail ? (
              <span className="participant-list__detail">{item.detail}</span>
            ) : null}
          </div>
          <div className="participant-list__actions">
            <Button
              aria-label={moveUpLabel(item.label)}
              disabled={index === 0}
              onClick={() => onMove(item.id, "up")}
              variant="secondary"
            >
              {moveUpText}
            </Button>
            <Button
              aria-label={moveDownLabel(item.label)}
              disabled={index === items.length - 1}
              onClick={() => onMove(item.id, "down")}
              variant="secondary"
            >
              {moveDownText}
            </Button>
          </div>
        </li>
      ))}
    </ol>
  );
}
