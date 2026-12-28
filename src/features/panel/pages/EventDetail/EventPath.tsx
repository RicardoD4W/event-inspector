import { RightArrowIcon } from "../../icons/right-arrow.icon";
import { getCssSelector } from "../../../selectors";
import { iconStyles } from "../../styles/iconStyles";
import { treeStyles } from "../../styles/treeStyles";
import { LAYOUT } from "../../styles/layout";
import { ScrollList } from "../../shared/ScrollList";

const EMPTY_MESSAGE = "No DOM path: the event target is not an element";

interface PathTreeProps {
  selectors: string[];
}

function PathTree({ selectors }: PathTreeProps) {
  if (selectors.length === 0) {
    return <div style={treeStyles.treeEmpty}>{EMPTY_MESSAGE}</div>;
  }

  const reversedPath = [...selectors].reverse();

  const renderNode = (selector: string, i: number) => {
    const target = i === 0;

    return (
      <div style={{ ...treeStyles.treeNode, paddingLeft: `${i * 8}px` }}>
        <span style={treeStyles.treeArrow}>
          <RightArrowIcon style={iconStyles.iconTiny} />
        </span>
        <span
          style={target ? treeStyles.treeSelectorTarget : treeStyles.treeSelector}
        >
          {selector}
        </span>
        {target && <span style={treeStyles.targetBadge}>TARGET</span>}
      </div>
    );
  };

  return (
    <div style={treeStyles.domTree}>
      <ScrollList
        items={reversedPath}
        maxHeight={LAYOUT.treeScrollMaxHeight}
        renderItem={renderNode}
        emptyMessage={EMPTY_MESSAGE}
      />
    </div>
  );
}

export function DomTree({ path }: { path: Element[] }) {
  return <PathTree selectors={(path ?? []).map((el) => getCssSelector(el))} />;
}

export function ComposedPathTree({ pathSelectors }: { pathSelectors?: string[] }) {
  return <PathTree selectors={pathSelectors ?? []} />;
}
