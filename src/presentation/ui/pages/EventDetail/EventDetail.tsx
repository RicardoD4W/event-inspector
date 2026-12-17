import { useState } from "react";
import type { EventRecord } from "../../../../domain/entities/EventRecord";
import {
  badgeStyles,
  detailStyles,
  scrollStyles,
  treeStyles,
  viewStyles,
} from "../../styles/components";
import { formatTime } from "../../shared/formatTime";
import { BackButton } from "../../shared/BackButton";
import { HighlightHint } from "../../shared/HighlightHint";
import { useViewTransition } from "../../hooks/useViewTransition";
import { ComposedPathTree, DomTree } from "./EventPath";
import { formatDetail } from "./formatDetail";

export interface EventDetailProps {
  event: EventRecord;
  onBack: () => void;
  onTargetClick: (element: Element) => void;
  isExiting?: boolean;
}

export function EventDetail({
  event,
  onBack,
  onTargetClick,
  isExiting,
}: EventDetailProps) {
  const [hovered, setHovered] = useState(false);
  const visible = useViewTransition();

  return (
    <div
      style={{
        ...scrollStyles.detailView,
        ...(visible ? viewStyles.visible : {}),
        ...(isExiting
          ? { ...viewStyles.exiting, transition: viewStyles.exitTransition }
          : {}),
      }}
    >
      <div style={detailStyles.detailHeader}>
        <BackButton onClick={onBack} />
      </div>

      <div>
        <div
          style={{
            ...detailStyles.eventSummary,
            ...(hovered ? detailStyles.eventSummaryHover : {}),
          }}
          onClick={() => onTargetClick(event.targetElement)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTargetClick(event.targetElement);
            }
          }}
          role="button"
          tabIndex={0}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <span
            style={
              event.eventType === "native"
                ? badgeStyles.badgeNative
                : badgeStyles.badgeCustom
            }
          >
            {event.eventType}
          </span>
          <span style={detailStyles.detailEventName}>{event.name}</span>
          <HighlightHint />
        </div>

        <div style={detailStyles.eventMeta}>
          <div style={detailStyles.metaRow}>
            <span style={detailStyles.metaLabel}>Target:</span>
            <code style={detailStyles.metaCode}>{event.target}</code>
          </div>
          <div style={detailStyles.metaRow}>
            <span style={detailStyles.metaLabel}>Time:</span>
            <span style={detailStyles.metaValue}>{formatTime(event.timestamp)}</span>
          </div>
          {event.eventType === "custom" && (
            <div style={detailStyles.metaRow}>
              <span style={detailStyles.metaLabel}>Bubbles:</span>
              <span style={detailStyles.metaValue}>
                {event.bubbles ? "Yes" : "No"}
              </span>
            </div>
          )}
          {event.eventType === "custom" && (
            <div style={detailStyles.metaRow}>
              <span style={detailStyles.metaLabel}>Composed:</span>
              <span style={detailStyles.metaValue}>
                {event.composed ? "Yes" : "No"}
              </span>
            </div>
          )}
          {event.eventType === "custom" && event.detail !== undefined && (
            <div style={detailStyles.detailPayloadRow}>
              <span style={detailStyles.metaLabel}>Detail:</span>
              <pre style={detailStyles.detailPayload}>
                {formatDetail(event.detail)}
              </pre>
            </div>
          )}
        </div>

        <div style={treeStyles.treeSection}>
          <h4 style={treeStyles.treeTitle}>Event Path</h4>
          {event.composedPathSelectors &&
          event.composedPathSelectors.length > 0 ? (
            <ComposedPathTree pathSelectors={event.composedPathSelectors} />
          ) : (
            <DomTree path={event.composedPath || []} />
          )}
        </div>
      </div>
    </div>
  );
}
