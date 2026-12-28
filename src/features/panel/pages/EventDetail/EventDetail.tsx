import { useMemo, useState } from "preact/hooks";
import type { EventRecord } from "../../../../shared";
import { badgeStyles } from "../../styles/eventStyles";
import { detailStyles } from "../../styles/detailStyles";
import { scrollStyles } from "../../styles/scrollStyles";
import { treeStyles } from "../../styles/treeStyles";
import { viewStyles } from "../../styles/viewStyles";
import { formatTime } from "../../shared/formatTime";
import { pointerOutside } from "../../shared/hover";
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

  const time = useMemo(() => formatTime(event.timestamp), [event.timestamp]);
  const detailText = useMemo(
    () => (event.detail === undefined ? null : formatDetail(event.detail)),
    [event.detail],
  );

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
        <button
          type="button"
          style={{
            ...detailStyles.eventSummary,
            width: "100%",
            font: "inherit",
            color: "inherit",
            textAlign: "left",
            ...(hovered ? detailStyles.eventSummaryHover : {}),
          }}
          onClick={() => onTargetClick(event.targetElement)}
          onMouseOver={(e) => {
            if (pointerOutside(e.currentTarget, e.relatedTarget)) {
              setHovered(true);
            }
          }}
          onMouseOut={(e) => {
            if (pointerOutside(e.currentTarget, e.relatedTarget)) {
              setHovered(false);
            }
          }}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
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
        </button>

        <div style={detailStyles.eventMeta}>
          <div style={detailStyles.metaRow}>
            <span style={detailStyles.metaLabel}>Target:</span>
            <code style={detailStyles.metaCode}>{event.target}</code>
          </div>
          <div style={detailStyles.metaRow}>
            <span style={detailStyles.metaLabel}>Time:</span>
            <span style={detailStyles.metaValue}>{time}</span>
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
                {detailText}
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
