# Run ResumeAI

ResumeAI compares one resume with one job description. The API extracts text and scores tracked skills and keyword coverage. A local sentence-transformer compares passages and returns the closest resume excerpts. Reports are guidance for revising a resume. The score is an app-specific heuristic.

## Free portfolio deployment with Render and Neon

Use a single **Render Free web service** for Next.js and Express and a **Neon Free project** for PostgreSQL. This setup keeps PDF and DOCX uploads, saved history, revision suggestions, and interview preparation. It uses keyword-based resume evidence in place of the Python transformer to fit the free web service. Reports label the comparison method.

1. **Push the project to GitHub.** Commit the application and hosting configuration, including `render.yaml` and `start-render.cjs`, and push your branch. Keep `.env`, real resumes, and database credentials out of Git.
2. **Create the database.** Open the [Neon Console](https://console.neon.tech/), create a project on the Free plan, and use **Connect** to copy its PostgreSQL connection string. Use the role that owns the application database so the API can apply its schema at startup. Keep the TLS parameters from the supplied string. For a small demo, a direct connection is sufficient.
3. **Deploy the Blueprint.** In the [Render dashboard](https://dashboard.render.com/), choose **New → Blueprint**, connect the GitHub repository and branch, and use the root `render.yaml`. Enter the Neon connection string as `DATABASE_URL` when prompted. Select the Free plan if Render asks you to confirm the instance. The Blueprint sets the build and start commands, the health check, secure cookies, and the one-at-a-time upload limit.
4. **Verify the public demo.** Open your service’s HTTPS `.onrender.com` URL after the deploy is live. Check `/api/health`, upload a synthetic resume from `/dashboard`, and confirm that the report displays keyword evidence and interview prep. Reopen the report from History. In a private browser window, the saved report should be inaccessible.
5. **Share the live URL.** Use the Render URL on your resume or portfolio. A useful project summary is “Built and deployed a Next.js and Express resume analyzer with PostgreSQL, evidence-linked feedback, and role-specific interview practice.”

Render can sleep after 15 minutes of inactivity, so allow time for the first visit to start the service. Free compute and database usage are subject to provider quotas. Prefer Neon over Render’s free database for an ongoing demo because Render's free databases expire after 30 days. [Render free limits](https://render.com/docs/free) · [Neon free plan](https://neon.com/pricing)

If Render asks for manual settings, choose **Node** and **Free**, leave the root directory empty, set the health check to `/api/health`, and copy the commands and environment values from [render.yaml](render.yaml). If the health check fails, inspect the service logs for the database initialization error. Confirm that the Neon connection string is in the service’s environment, that its role can create and alter the tables, and that the project is active. Store the connection string only as a server-side secret. [Render Blueprint guide](https://render.com/docs/infrastructure-as-code)

Use a synthetic resume when showing the demo. The application database keeps the uploaded filename, job description, results, and selected evidence excerpts, as described below.

## Docker Compose

Use Docker with Compose v2 on a host with available ports 80 and 443. The first image build downloads the CPU model and dependencies. As a starting point, allocate 2 CPU cores and 4 GB of RAM and measure under your expected load.

1. Copy `.env.example` to `.env` and set a strong, unique `POSTGRES_PASSWORD`.
2. For a public deployment, set `SITE_ADDRESS` to your domain name and `SECURE_COOKIES=true`. Point the hostname at the Docker host and allow inbound ports 80 and 443 so Caddy can provision HTTPS. The default address is for a local HTTP preview.
3. Run `docker compose up -d --build` and check `docker compose ps`. Open the configured address, upload a sample resume, and reopen the saved report from History. Review failures with `docker compose logs gateway frontend backend semantic database`.

Only the Caddy gateway publishes host ports. The API applies `backend/schema.sql` at startup using its configured database account, which needs schema creation and migration permissions. PostgreSQL data and Caddy certificates live in named volumes. Back up the database before deploying over an existing installation. Changing `POSTGRES_PASSWORD` in an existing Compose deployment also requires rotating the database user's password.

## Run the three services directly

Use Node.js 24, Python 3.12, and an existing PostgreSQL database. Run each service in its own terminal.

- **API**. In `backend`, copy `.env.example` to `.env`, set the PostgreSQL values or `DATABASE_URL`, run `npm ci`, then `npm start`.
- **Semantic service**. In `ai-service`, activate a Python virtual environment. Install CPU PyTorch with `python -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.13.0`, install the other packages with `python -m pip install -r requirements.txt`, then run `python -m uvicorn app:app --host 127.0.0.1 --port 8000`. The first start downloads the model. The API can still produce a keyword-based report when the model is unavailable.
- **Frontend**. In `frontend`, run `npm ci` and `npm run dev`. Open `http://localhost:3000`. The server-side API calls default to `http://127.0.0.1:5000`. Set `BACKEND_URL` on the Next.js server if your API listens elsewhere. For a standalone production build, the frontend Dockerfile shows which static assets to copy.

## Reports and storage

Each browser receives an HTTP-only history cookie. Keep that cookie to reopen reports. Clearing it, switching browsers, or waiting for it to expire removes access from that browser. The database retains reports unless you remove them through your database retention process. Old reports from the previous global history stay in PostgreSQL without a browser owner and cannot be opened by this release.

The upload lives in memory while the API parses it. PostgreSQL stores the filename, submitted job description, scores, skill findings, suggestions, and excerpts used as evidence. Configure database backups and retention according to the data you plan to accept. This release has browser-scoped history and no accounts or cross-device synchronization.

## When RAG would fit

The current workflow already has its sources in the uploaded resume and job description. The semantic service searches those inputs in memory, so it needs neither a vector database nor a generation service. Retrieval-augmented generation would become relevant if you later add an external career guide or occupation knowledge base and want generated advice grounded in cited sources.
