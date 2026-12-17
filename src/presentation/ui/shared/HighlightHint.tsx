import { detailStyles } from "../styles/components";

function HighlightIcon() {
  return <span>👆</span>;
}

export function HighlightHint() {
  return (
    <span style={detailStyles.highlightHint}>
      <HighlightIcon />
      {" click to highlight"}
    </span>
  );
}
