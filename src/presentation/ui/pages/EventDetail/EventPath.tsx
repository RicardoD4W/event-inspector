import { RightArrowIcon } from "../../../../icons/right-arrow.icon";
import { getCssSelector } from "../../../../infrastructure/css-selector/CssSelector";
import { treeStyles } from "../../styles/components";
import { VirtualScroll } from "../../shared/VirtualScroll";

const ITEM_HEIGHT = 18;

export function DomTree({ path }: { path: Element[] }) {
  if (!path || path.length === 0) {
    return <div style={treeStyles.treeEmpty}>No DOM path: the event target is not an element</div>;
  }

  const reversedPath = [...path].reverse();

  const renderNode = (el: Element, i: number) => {
    const selector = getCssSelector(el);
    const target = i === 0;

    return (
      <div style={{ ...treeStyles.treeNode, paddingLeft: `${i * 8}px` }}>
        <span
          style={{
            ...treeStyles.treeArrow,
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          <RightArrowIcon style={{ width: 12, height: 12 }} />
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
      <VirtualScroll
        items={reversedPath}
        itemHeight={ITEM_HEIGHT}
        maxHeight={200}
        renderItem={renderNode}
        emptyMessage="No DOM path: the event target is not an element"
      />
    </div>
  );
}

export function ComposedPathTree({ pathSelectors }: { pathSelectors?: string[] }) {
  if (!pathSelectors || pathSelectors.length === 0) {
    return <div style={treeStyles.treeEmpty}>No DOM path: the event target is not an element</div>;
  }

  const reversedPath = [...pathSelectors].reverse();

  const renderNode = (selector: string, i: number) => {
    const target = i === 0;

    return (
      <div style={{ ...treeStyles.treeNode, paddingLeft: `${i * 8}px` }}>
        <span
          style={{
            ...treeStyles.treeArrow,
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          <RightArrowIcon style={{ width: 12, height: 12 }} />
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
      <VirtualScroll
        items={reversedPath}
        itemHeight={ITEM_HEIGHT}
        maxHeight={200}
        renderItem={renderNode}
        emptyMessage="No DOM path: the event target is not an element"
      />
    </div>
  );
}
