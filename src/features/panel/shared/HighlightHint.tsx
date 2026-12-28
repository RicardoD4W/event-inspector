import { detailStyles } from "../styles/detailStyles";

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
