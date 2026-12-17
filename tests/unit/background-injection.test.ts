import { describe, it, expect, vi, beforeEach } from "vitest";

type IconListener = (tab: { id?: number }) => Promise<void> | void;
type UpdatedListener = (tabId: number, changeInfo: { status?: string }) => void;
type RemovedListener = (tabId: number) => void;

function stubChrome() {
  const injected: string[][] = [];
  const messages: unknown[] = [];
  let iconListener: IconListener | undefined;
  const updatedListeners: UpdatedListener[] = [];
  const removedListeners: RemovedListener[] = [];

  vi.stubGlobal("chrome", {
    action: {
      onClicked: {
        addListener: (listener: IconListener) => {
          iconListener = listener;
        },
      },
    },
    tabs: {
      sendMessage: async (_tabId: number, message: unknown) => {
        messages.push(message);
      },
      onUpdated: {
        addListener: (listener: UpdatedListener) => {
          updatedListeners.push(listener);
        },
      },
      onRemoved: {
        addListener: (listener: RemovedListener) => {
          removedListeners.push(listener);
        },
      },
    },
    scripting: {
      executeScript: async ({ files }: { files: string[] }) => {
        injected.push(files);
      },
    },
  });

  return {
    injected,
    messages,
    updatedListeners,
    removedListeners,
    clickIcon: async (tabId: number) => {
      if (!iconListener) throw new Error("the icon listener was not registered");
      await iconListener({ id: tabId });
    },
  };
}

async function loadBackground() {
  await import("../../src/background");
}

describe("background script injection", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("injects the page hook and the content script on the first icon click", async () => {
    const chromeStub = stubChrome();
    await loadBackground();

    await chromeStub.clickIcon(7);

    expect(chromeStub.injected).toEqual([
      ["page-hook.js"],
      ["bootstrap.js", "content-script.js"],
    ]);
    expect(chromeStub.messages).toEqual([{ action: "toggle" }]);
  });

  it("does not inject again while the tab keeps the same document", async () => {
    const chromeStub = stubChrome();
    await loadBackground();

    await chromeStub.clickIcon(7);
    await chromeStub.clickIcon(7);

    expect(chromeStub.injected).toHaveLength(2);
  });

  it("injects again after the tab navigates to another document", async () => {
    const chromeStub = stubChrome();
    await loadBackground();

    await chromeStub.clickIcon(7);
    chromeStub.updatedListeners.forEach((listener) =>
      listener(7, { status: "loading" }),
    );
    await chromeStub.clickIcon(7);

    expect(chromeStub.injected).toHaveLength(4);
  });

  it("forgets the tab when it is closed", async () => {
    const chromeStub = stubChrome();
    await loadBackground();

    await chromeStub.clickIcon(7);
    chromeStub.removedListeners.forEach((listener) => listener(7));
    await chromeStub.clickIcon(7);

    expect(chromeStub.injected).toHaveLength(4);
  });
});
