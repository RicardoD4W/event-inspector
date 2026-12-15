import { useEffect, useState } from "react";
import type { EventRecord } from "../../../../domain/entities/EventRecord";
import {
  badgeStyles,
  buttonStyles,
  detailStyles,
  scrollStyles,
  treeStyles,
} from "../../styles/components";
import { formatTime } from "../../shared/formatTime";
import { THEME, TIMING } from "../../theme";
import { ComposedPathTree, DomTree } from "./EventPath";

export interface EventDetailProps {
  event: EventRecord;
  onBack: () => void;
  onTargetClick: (element: Element) => void;
  isExiting?: boolean;
  isMinimized?: boolean;
}

export function EventDetail({
  event,
  onBack,
  onTargetClick,
  isExiting,
  isMinimized = false,
}: EventDetailProps) {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (isExiting) {
      setVisible(false);
    } else {
      const timer = setTimeout(() => setVisible(true), 50);
      return () => clearTimeout(timer);
    }
  }, [isExiting]);

  return (
    <div
      style={{
        ...scrollStyles.detailView,
        ...(visible ? scrollStyles.detailViewVisible : {}),
        ...(isExiting ? scrollStyles.detailViewExiting : {}),
      }}
    >
      <div style={detailStyles.detailHeader}>
        <button
          style={buttonStyles.backBtn}
          onClick={onBack}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateX(-2px)";
            e.currentTarget.style.boxShadow = `0 4px 12px ${THEME.shadow}`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateX(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          ← Back
        </button>
      </div>

      <div
        style={{
          overflow: isMinimized ? "hidden" : "auto",
          maxHeight: isMinimized ? "0px" : "none",
          transition: `max-height ${TIMING.normal} ${TIMING.easing}`,
        }}
      >
        <div
          style={{
            ...detailStyles.eventSummary,
            ...(hovered ? detailStyles.eventSummaryHover : {}),
          }}
          onClick={() => onTargetClick(event.targetElement)}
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
          <span style={detailStyles.highlightHint}>👆 click to highlight</span>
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
            <div style={detailStyles.metaRow}>
              <span style={detailStyles.metaLabel}>Detail:</span>
              <code style={detailStyles.metaCode}>
                <pre>{JSON.stringify(event.detail, null, 2)}</pre>
              </code>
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
