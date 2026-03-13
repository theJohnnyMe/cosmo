# Studio Side Menu Redesign

This document summarizes the UX and frontend changes implemented on the `johnny/side-menu-redesign` branch.

## What Was Improved

### 1. Reorganized the primary navigation

I grouped the sidebar into clearer sections:

- `GRAPH MANAGEMENT`
- `CONFIGURATION`
- `ACCESS & IDENTITY`
- `MONITORING`

Why:

- The previous navigation mixed product areas, account links, and organization actions in one long list.
- Grouping related items makes scanning faster and reduces the time needed to find common destinations.
- The role-based visibility rules are now defined in one place, which makes the menu easier to maintain.

### 2. Moved non-primary actions out of the main sidebar

I moved secondary actions into more contextual places:

- `Account settings` and `Billing` are now in the user menu.
- `Organization settings` is now in the organization switcher dropdown.
- Documentation stays available as a secondary sidebar action instead of competing with primary navigation items.

Why:

- These actions are important, but they are not part of the main graph-management workflow.
- Removing them from the primary navigation keeps the sidebar focused on day-to-day product tasks.

### 3. Improved mobile navigation behavior

I updated the mobile menu to behave more like a proper dialog:

- Added dialog semantics and labels.
- Added `aria-expanded`, `aria-controls`, and `aria-current` where relevant.
- Focus moves into the mobile menu when it opens.
- Pressing `Escape` closes the mobile menu and returns focus to the toggle button.

Why:

- The mobile menu is easier to use with keyboard navigation and assistive technologies.
- This also reduces ambiguity around the current navigation state.

### 4. Improved interaction styling and dropdown behavior

I aligned hover, focus, and active states across the sidebar and dropdown menus, and kept dropdown content scrollable when space is limited.

I also improved keyboard tabbing through the side menu so it is better aligned with accessibility expectations. The side menu now uses one consistent pink focus outline across its interactive elements, which makes keyboard focus easier to follow.

Why:

- Consistent interaction states make the UI feel more polished and predictable.
- A single visible focus treatment makes tab navigation across the side menu clearer and more accessible.
- Scrollable dropdowns prevent clipping issues when there are many options or limited viewport height.

### Manual verification checklist

1. Confirm the desktop sidebar is grouped into the new sections and is easier to scan.
2. Confirm graph-related pages remain under the main sidebar flow.
3. Open the user menu and verify `Account settings` is present.
4. If billing is available in your local setup, verify `Billing` appears in the user menu for admins instead of the sidebar.
5. Open the organization switcher and verify `Organization settings` is available there.
6. Verify the Documentation link remains accessible as a secondary action.
7. On mobile width, open the menu and verify focus moves into the menu.
8. While the mobile menu is open, press `Escape` and verify it closes and returns focus to the trigger button.
9. Navigate with keyboard only and verify visible focus states on sidebar items, dropdowns, and menu triggers.
10. Verify active navigation items are visually distinct and correctly reflect the current route.

## Trade-Offs And Decisions

- I chose a grouped information architecture instead of adding more items to the existing flat list. This improves clarity, but it also means some current users need a short adjustment period.
- I moved account, billing, and organization settings into contextual menus to reduce sidebar clutter. The trade-off is one extra click for those destinations.
- I kept the implementation close to the existing sidebar and dropdown primitives instead of introducing a larger navigation abstraction. This reduced risk and kept the change focused, but it also means the current solution is still tied to the existing component structure.
- I centralized visibility rules in the nav definition so role-based rendering is easier to reason about. The trade-off is that the nav config is now slightly more structured than before.

## How To Test Locally

### Bootstrap the local environment

1. Clone `wundergraph/cosmo`.

2. Switch to this branch:

```bash
git checkout johnny/side-menu-redesign
```

3. Ensure the following prerequisites are installed:
   - Go `>= 1.25` with `$HOME/go/bin` on your `PATH`
   - Node.js `>= 22.11.0` via `nvm install 22 && nvm use 22`
   - pnpm `9` via `npm install -g pnpm@9`
   - Docker Desktop, or Docker Engine with Compose V2

4. Copy environment files:

```bash
cp controlplane/.env.example controlplane/.env
cp studio/.env.local.example studio/.env.local
cp cli/.env.example cli/.env
```

5. Enable Docker host networking in Docker Desktop:
   Docker Desktop -> Settings -> Resources -> Network -> enable `Enable host networking`

   This is required because Keycloak rejects non-HTTPS traffic from non-localhost sources. Host networking ensures requests appear as `localhost` inside the container.

6. Bootstrap the repo. This installs dependencies, generates code, starts infra containers, and builds libraries:

```bash
make

# If keycloak is in crash-loop then to resolve the issue:
make infra-build
make infra-up
```

7. Wait until Keycloak is ready, then confirm `http://localhost:8080` shows a sign-in page.

8. Run migrations and seed the database:

```bash
make migrate && make seed
```

9. Start the control plane in Terminal 1:

```bash
make start-cp
```

10. Start Studio in Terminal 2:

```bash
make start-studio
```

11. Open `http://localhost:3000/` and log in with:

```text
Username: foo@wundergraph.com
Password: wunder@123
```

12. Verify Studio loads and the UI changes appear when modifying components in the `studio/` directory.
