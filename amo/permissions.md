# Permissions justification

Paste into the "Permissions justification" field on the AMO submission form. Each entry
cites the code that uses it so a reviewer can check quickly.

> 這份與 `reviewer-notes.md` 一樣刻意用英文寫：讀者是 Mozilla 的審查員。

---

## Required

| Permission | Why it is needed | Where |
|---|---|---|
| `bookmarks` | This add-on *is* a bookmark browser: it reads the bookmark tree to render the list and offers edit (name and address), sort, move, delete (with a short-lived undo), new-folder and "Add this page". Moving a bookmark into the vault must also remove the native bookmark — otherwise it still shows up in the bookmark menu and hiding it is pointless. Since 1.4.0, one more use, off by default: when the user turns on "Sync through bookmarks", the add-on creates, updates and deletes bookmarks inside a single folder of its own under Other Bookmarks ("Bookmark Preview: vault sync data (do not edit)"). Each holds an empty title and a `data:,` URL carrying a piece of the vault's **ciphertext**, so Firefox's bookmark sync can carry a vault larger than `storage.sync`'s 100 KB. It never touches bookmarks outside that folder for this, and the folder is hidden from the add-on's own views. | `src/background/bookmark-tree.ts`, `src/background/vault.ts`, `src/storage/bookmark-store.ts` |
| `storage` | Stores preferences (density, preview source, trigger string, auto-lock minutes) and the encrypted vault. The same permission covers `storage.sync`, used two ways: the vault's opt-in encrypted copy (or, when it syncs through bookmarks, only its ~1 KB metadata: salt, wrapped key, chunk count, digest), and bookmark groups and pinned column counts from the full-page view (on by default, at most 20 KB, can be turned off in settings; never contains vault data). | `src/storage/settings.ts`, `src/storage/vault-store.ts`, `src/background/bookmark-grid.ts`, `src/storage/grid-sync.ts` |
| `unlimitedStorage` | Preview images are images. A few hundred bookmarks' worth of screenshots and cover art easily exceeds the default quota, after which Firefox starts evicting data — which the user experiences as previews mysteriously disappearing. | IndexedDB (`src/storage/thumbs-db.ts`) |
| `idle` | One of the vault's auto-lock triggers: clears the key from memory once the user has been away from the machine, with a user-configurable timeout. (The primary trigger is time since the vault was last used, which needs no permission.) | `src/background/vault-lock.ts` |
| `scripting` | Finding cover art requires running a small script in the page to inspect the **rendered DOM**. It reads image URLs and dimensions only; it does not modify the page. Parsing the HTML is not sufficient — many sites insert their cover image with JavaScript or place it in a CSS background. The same mechanism fetches the image bytes and resolves where a bookmark's URL redirects, both of which only work correctly from within the page. | `src/background/cover.ts`, `src/background/image-grab.ts`, `src/background/redirect-resolve.ts` |
| `menus` | Adds one context-menu item, "Use as this bookmark's preview", so the user can right-click any image on a page and pin it as that bookmark's preview. | `src/background/pick-cover.ts` |

## Optional (the add-on works without them)

| Permission | Why it is needed | Without it |
|---|---|---|
| `<all_urls>` | **Generating previews requires reading the rendered page.** Both paths need it: `tabs.captureVisibleTab` for a screenshot of the currently visible tab, and executing the cover-detection script in the page. A bookmark can point anywhere, so no fixed host list is possible. With it granted, the sidebar also reads the active tab's title and address to offer "Add this page"; they are kept in memory only and saved nowhere unless the user clicks it. | Only colour cards (a per-domain colour and initial). Everything else works normally. |
| `history` | When a bookmark is moved into the vault, **delete** that URL from browsing history. Without this the bookmark is hidden but the address bar still autocompletes the URL after a few keystrokes, which is a visible hole in the privacy the feature promises. | The "also clear this URL from history" checkbox has no effect. Everything else works normally. |

`history` is used solely to delete a single URL (`browser.history.deleteUrl` in
`src/background/vault.ts`). Browsing history is never read, stored or transmitted.

## What Firefox actually shows the user

Verified in `about:addons` → "Permissions and data" on Firefox 153:

- **Required**: Access bookmarks
- **Optional**: Access browsing history / Access your data for all websites /
  **Access your files** (`存取您電腦上的檔案`)

`storage`, `unlimitedStorage`, `idle`, `scripting` and `menus` do not appear on that
screen — they are not user-consented permissions.

That last entry is not requested separately: it is part of `<all_urls>`, whose match
pattern covers `file://`. In practice the add-on touches local files only if the user has
bookmarked a `file://` page, and does exactly what it does for any other URL (generate a
preview). It never reads files other than bookmarked ones.

## Permissions deliberately not requested

Worth stating because reviewers commonly ask:

- **No `tabs`.** `captureVisibleTab` is gated by the `<all_urls>` host permission and
  does not require `tabs`.
- **No `webRequest` / `proxy` / `cookies`.** No network traffic is intercepted or
  modified.
- **No `nativeMessaging`**, no remote code. Everything ships in the package; there is no
  `eval` and no dynamically loaded script.
- **No backend server.** The only outbound requests go to the bookmark's own site, to read
  its `og:image` or, for a bookmark of a whole site, its icon and Web App manifest — no
  third-party icon service; sync (vault ciphertext, opt-in; bookmark groups, default on) goes
  through Firefox's own `storage.sync`, or, for the vault ciphertext when the user opts in to
  it, through Firefox's own bookmark sync.
