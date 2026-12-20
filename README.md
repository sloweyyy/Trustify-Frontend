<p align="center">
  <img src="docs/brand/logos/b-header-color.svg" alt="Trustify" height="56">
</p>

<p align="center">
  <strong>Hồ sơ rõ ràng. An tâm từng bước.</strong>
</p>

<p align="center">
  <a href="https://trustify.slowey.dev/?offline"><strong>Try without signing in</strong></a> ·
  <a href="https://trustify.slowey.dev/tour/">Watch the 43-second tour</a> ·
  <a href="https://www.behance.net/gallery/260223923/Trustify-Vietnamese-Notarization-Web-Mobile">Behance case study</a> ·
  <a href="https://trustify.slowey.dev/">Live app</a> ·
  <a href="https://trustify.slowey.dev/pitch/">Pitch deck</a>
</p>

[![Animated preview of a Trustify sample request, notary review, signature and file comparison](docs/demo/trustify-preview.gif)](https://trustify.slowey.dev/tour/)

# Trustify

Trustify is a Vietnamese online notarization prototype. Applicants prepare a request, a notary reviews it, and both can follow the same record through signing and delivery. The live app keeps files in private storage and records a file fingerprint on Solana devnet.

[![CI](https://github.com/sloweyyy/Trustify-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/sloweyyy/Trustify-Frontend/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## Who can pick up your diploma?

The [video tour](https://trustify.slowey.dev/tour/) follows one sample authorization to collect a diploma. At [00:29](https://trustify.slowey.dev/tour/trustify.mp4#t=29), changing **Anh** to **Ánh** makes the file comparison fail. You can run the same check in your browser.

[Download the 1080p video](https://trustify.slowey.dev/tour/trustify.mp4) · [English subtitles](docs/demo/trustify.en.srt) · [Phụ đề tiếng Việt](docs/demo/trustify.vi.srt) · [Project story](https://slowey.dev/blog/trustify-from-course-project-to-hackathon-winner)

### Follow along

Open the **[interactive demo](https://trustify.slowey.dev/?offline)**. A fresh workspace has six sample requests. The next one gets the number **HS-1026**.

1. **Submit.** Choose **Tạo hồ sơ**. Keep **Hợp đồng ủy quyền** selected and choose **Gửi hồ sơ mẫu**.
2. **Review.** Choose **Chuyển sang công chứng viên**, then **Tiếp nhận hồ sơ** and **Yêu cầu ký số**.
3. **Sign and pay.** Switch back with **Chuyển sang cá nhân**. Choose **Tự vẽ chữ ký**, draw a few practice strokes and save. Select **Thanh toán thử** to simulate the 50,000 VND fee.
4. **Check the file.** Open **Xem ví tài liệu** and select **HS-1026**. Download the sample with **Tải tệp mẫu**. Choose **Chọn tệp đối chiếu** to check the original, then try an edited copy.
5. **See the totals.** Open **Quản trị viên**. Four of the seven requests are complete. Three have reached the wallet.

Signing, payment and NFT issuance are simulated. The SHA-256 comparison runs locally. It checks whether the file matches the sample and cannot establish legal validity.

### Present without a connection

Open the demo online once. Wait for **Sẵn sàng dùng ngoại tuyến** at the bottom, then reopen the same link in that browser. **Đặt lại bản dùng thử** restores the six samples. Only sample state is saved under `trustify.demo.v1`. The video is separate. Download the MP4 before presenting offline.

## What it does

| Role | Main screens |
|---|---|
| **Public** | Home, notary services and pricing, look up or verify a hồ sơ, sign in/up (email or Google), policy pages, AI assistant |
| **User** | Step-by-step **Tạo hồ sơ công chứng** wizard, history with status and payment, multi-party **phiên công chứng** (sessions), drawing a signature, **ví tài liệu** (NFT document wallet) with share and purchase, profile |
| **Notary** | Workload overview, queues for documents awaiting review and signature, side-by-side document review with accept/reject, session review, history |
| **Admin** | Metrics dashboard, employee, user and notary management, settings |

Every hồ sơ moves through the same lifecycle, shown with the same labels everywhere:

**Chờ xử lý → Đang xử lý → Chờ ký số → Hoàn tất** (or **Bị từ chối**). After payment, the live app can issue an NFT referencing the file fingerprint. The record appears in **Ví tài liệu**.

## Try the live app

The QA environment is live at **https://trustify.slowey.dev**. The API runs on a free plan and sleeps when idle, so the first request can take about a minute.

| Role | Email | Password |
|---|---|---|
| User | `trustify.user@example.com` | `Trustify@123` |
| Notary | `trustify.notary@example.com` | `Trustify@123` |
| Admin | `trustify.admin@example.com` | `Trustify@123` |

> The separate live app supports PayOS or a simulated checkout, depending on server configuration. It uses **Solana devnet** (test network).

## Tech stack

| | |
|---|---|
| UI | React 18, Create React App 5, MUI v6 (with `@mui/x-data-grid` and `@mui/x-date-pickers`), Be Vietnam Pro |
| State and routing | Redux Toolkit, React Router 6 |
| Data | Axios with token refresh, Chart.js |
| Tests | Jest, React Testing Library |
| Hosting | Vercel |

## Getting started

Use Node.js 20. Only the live workflow needs the [Trustify backend](https://github.com/sloweyyy/Trustify-Backend).

```bash
git clone https://github.com/sloweyyy/Trustify-Frontend.git
cd Trustify-Frontend
npm ci
cp .env.example .env
npm start            # http://localhost:3000
```

Open [localhost:3000/?offline](http://localhost:3000/?offline) for the sample workspace. To test offline reloads, serve the production `build/` directory on localhost. The postbuild script generates the demo service worker. The development server skips registration.

For live requests, set the backend URL in `.env` with `/v1` and no trailing slash.

```bash
# Local backend (run it on a port other than 3000, e.g. PORT=3100)
REACT_APP_API_BASE_URL=http://localhost:3100/v1

# Or use the hosted QA API
REACT_APP_API_BASE_URL=https://trustify-api-ar4i.onrender.com/v1
```

| Command | What it does |
|---|---|
| `npm start` | Development server with hot reload |
| `CI=false npm run build` | Production build into `build/` (`CI=false` because the existing lint warnings would otherwise fail the build) |
| `npm test` | Jest in watch mode; `CI=true npm test -- --watchAll=false` runs once |
| `npx eslint <files>` | Lint the files you changed |

## Project structure

```
src/
├── App.js                # Routes, theme provider, app shell
├── demo/                 # Local sample records, role views and file check
├── components/           # Shared UI (shell, dialogs, cards, status chips, signature pad…)
│   └── shared/           # Design-system primitives: DocumentStatusChip, PageFeedback, SignaturePad…
├── pages/                # Screens by area: admin/, notary/, services/ (user), signin/, static/…
├── services/             # API clients (one file per backend resource)
├── stores/               # Redux Toolkit slices and actions
├── config/theme/         # Design tokens (tokens.json) and MUI v6 overrides
├── routes/               # Public/private/payment route guards
└── utils/                # Constants, documentStatus, formatVnd…
public/tour/              # Video player, MP4 and WebVTT subtitles
docs/
├── demo/                 # Animated preview and downloadable subtitles
├── brand/                # Brand identity, approved logo B, audit
├── design-system.md      # Tokens, components, screen specs
└── design/               # Revamp progress log and before/after screenshots
```

## Design system

[![Trustify on Behance. The applicant’s mobile view and the notary’s review of a sample authorization.](docs/demo/trustify-case-study.jpg)](https://www.behance.net/gallery/260223923/Trustify-Vietnamese-Notarization-Web-Mobile)

The [web and mobile case study](https://www.behance.net/gallery/260223923/Trustify-Vietnamese-Notarization-Web-Mobile) follows **HS-1026** from the applicant’s phone to the notary’s desk and back to **Ví tài liệu**. The request number stays visible as the next action changes from review to signing to file comparison.

- **[Brand identity](docs/brand/brand-identity.md)**: positioning, voice (addressing users as "bạn"), logo, colour, typography.
- **[Design system](docs/design-system.md)**: tokens, MUI component mapping, per-role screen specs, accessibility rules.
- **[Revamp progress](docs/design/PROGRESS.md)**: PR-by-PR implementation log.

When building UI, use theme tokens (`theme.palette`, `theme.trustify.*`) and the shared components in `src/components/shared/` rather than hard-coded colours or `sx` values.

## Deployment and CI

- **Hosting:** Vercel project `trustify-notary`. `main` deploys to production, and every PR gets a preview. `vercel.json` sets the build command and SPA rewrites. Set `REACT_APP_API_BASE_URL` in the Vercel project settings.
- **CI:** `.github/workflows/ci.yml` installs and builds every PR. GitGuardian scans every PR for secrets.

## Contributing

1. Branch from `main` and keep each PR focused.
2. Don't change API contracts here. They live in the [backend](https://github.com/sloweyyy/Trustify-Backend).
3. Make sure `CI=false npm run build` passes, and include before/after screenshots for UI changes.

## License

[MIT](LICENSE)
