# Optional MCP Integrations (Paid, Authenticated, or Service-Dependent)

None of the MCP servers below are required by the `design-engineering` core. Enable them **only** when the adopting project already uses the underlying platform and the user explicitly authorizes credentials, network access, and data sharing.

---

## 1. Storybook MCP (`@storybook/addon-mcp`)

- **Use when:** The adopting repository *already* maintains Storybook `10.3+` as its component catalog. **Never introduce Storybook solely to obtain an MCP server.**
- **What it unlocks:** Live component API/prop discovery (`docs-list`, `docs-show`), mapping changed source files to impacted stories (`stories-changed`), and automated browser interaction + accessibility checks (`test-run`).
- **Cost & privacy:** Free and local (`http://localhost:6006/mcp`, MIT). Remote Chromatic hosting is optional and paid.
- **Opt-in project config (local dev server running):**
  ```json
  {
    "mcpServers": {
      "storybook": {
        "url": "http://localhost:6006/mcp"
      }
    }
  }
  ```
- **Free fallback:** Inspect component source files, stories, and TypeScript prop types directly via local file search.

---

## 2. Figma MCP & Code Connect

- **Use when:** Design teams actively maintain Figma design files and component libraries as a source of truth (especially with Code Connect mappings to repository components).
- **Cost, auth & privacy:** Proprietary. Uses browser OAuth against `https://mcp.figma.com/mcp` under the user's Figma account permissions. Free Starter plans are heavily rate-limited (~6–20 read calls/month); routine use requires a paid Full or Dev seat. Do not grant canvas-write access unless authorized.
- **Opt-in config:**
  ```json
  {
    "mcpServers": {
      "figma": {
        "url": "https://mcp.figma.com/mcp"
      }
    }
  }
  ```
- **Free fallback:** Export screenshots or design specs manually and read canonical code tokens/components directly.

---

## 3. Mobbin MCP (`https://api.mobbin.com/mcp`)

- **Use when:** The user has an active paid **Mobbin Pro, Team, or Enterprise** subscription (~$10–$24+/member/mo) and wants task/flow reference screenshots from 600,000+ real apps.
- **Auth & privacy:** Streamable HTTP MCP with browser OAuth. Do not upload private proprietary screenshots or unpublished customer code without explicit authorization. Skills repo (`mobbin/skills`, SHA `29833bd8`, MIT) is optional.
- **Opt-in config:**
  ```json
  {
    "mcpServers": {
      "mobbin": {
        "url": "https://api.mobbin.com/mcp"
      }
    }
  }
  ```
- **Free fallback:** Follow [`skills/design-engineering/references/reference-research.md`](../../skills/design-engineering/references/reference-research.md) using public design systems (Apple HIG, Shopify Polaris, GitHub Primer, GOV.UK, Vercel Geist), WCAG/APG, Baymard/NNg evidence, and observed public flows.
