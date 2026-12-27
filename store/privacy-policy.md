# Privacy Policy — Event Inspector

Last updated: 27 December 2026

Event Inspector is a Chrome extension that captures the events a web page fires
and shows them in an on-page panel. This policy explains what the extension
does with the information it handles.

## Information we collect

None. Event Inspector does not collect, transmit, sell or share any personal
data, telemetry, analytics or usage statistics.

## Information the extension handles on your device

- **Captured events.** The events fired by the page you are inspecting are
  displayed in the panel and kept in memory while the page is open. They are
  discarded when the page is reloaded or closed.
- **Your settings.** The events you choose to capture, the highlight colour and
  the position of the panel are stored in your browser's local extension
  storage (`chrome.storage.local`). This data stays on your device, is readable
  only by the extension and is removed when you uninstall it.

## Network activity

Event Inspector makes no network requests. It has no account system, no server
and no third-party services, and it never downloads or executes remote code.

## Third-party code

The extension contains no third-party tracking, analytics or advertising code.

## Permissions

- `activeTab` and `scripting` are used only to inject the event capture hook
  into the tab you activate by clicking the extension icon.
- `storage` is used only to keep your settings between sessions.

## Children

Event Inspector is a developer tool and is not directed at children.

## Changes

If this policy changes, the updated version will be published with the
extension and the "Last updated" date above will change.

## Contact

Questions about this policy can be raised as an issue at
<https://github.com/RicardoD4W/event-inspector/issues>.
