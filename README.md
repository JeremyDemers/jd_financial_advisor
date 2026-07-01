# jd Financial Advisor

A production-oriented, multi-agent financial planning platform running on AWS.

![Multi-agent financial intelligence platform](assets/jd.png)

`jd` combines a Next.js frontend, a FastAPI backend, AWS serverless infrastructure, Aurora PostgreSQL, S3-backed vector search, Bedrock-hosted models, and a five-agent analysis workflow to produce portfolio reports, charts, and retirement projections.

> This is a portfolio demonstration, not financial advice. Complete an independent security, compliance, and reliability review before using it with real customer money or sensitive financial data.

## What it demonstrates

- Multi-agent orchestration with specialized planner, reporter, charting, retirement, and instrument-tagging agents
- Serverless AWS deployment with Lambda, SQS, API Gateway, CloudFront, S3, Aurora Serverless v2, SageMaker, and Bedrock
- Cost-conscious vector search using S3 Vectors and a SageMaker embedding endpoint
- Clerk authentication with per-user portfolio data separation
- Portfolio CRUD, async AI analysis jobs, markdown reports, Recharts-compatible chart data, and retirement simulations
- CloudWatch dashboards and LangFuse-compatible observability patterns

## Architecture

```mermaid
graph TB
    User[User Browser] --> CF[CloudFront CDN]
    CF --> S3[S3 Static Frontend]
    CF --> APIG[API Gateway]
    APIG --> API[FastAPI Lambda]
    User --> Clerk[Clerk Auth]

    API --> Aurora[(Aurora Serverless v2 PostgreSQL)]
    API --> SQS[SQS Analysis Queue]
    SQS --> Planner[Planner Agent]

    Planner --> Tagger[Tagger Agent]
    Planner --> Reporter[Reporter Agent]
    Planner --> Charter[Charter Agent]
    Planner --> Retirement[Retirement Agent]

    Reporter --> S3V[(S3 Vectors)]
    S3V --> SageMaker[SageMaker Embeddings]
    Planner --> Bedrock[AWS Bedrock / Nova Pro]
    Reporter --> Bedrock
    Charter --> Bedrock
    Retirement --> Bedrock
    Tagger --> Bedrock

    Planner --> Aurora
    Reporter --> Aurora
    Charter --> Aurora
    Retirement --> Aurora
```

## Repository layout

```text
backend/
  api/          FastAPI Lambda used by the frontend
  planner/      Orchestrator agent
  tagger/       Financial instrument classification agent
  reporter/     Portfolio report-writing agent
  charter/      Chart-generation agent
  retirement/   Retirement projection agent
  researcher/   Market research service
  ingest/       Document ingestion and S3 Vector search helpers
  database/     Aurora Data API client, schema, migrations, seed data

frontend/
  pages/        Next.js Pages Router application
  components/   UI components
  lib/          API/config helpers

terraform/
  embedding/       SageMaker embedding endpoint
  ingestion/       Vector bucket, ingest Lambda, API Gateway
  researcher/      Research service infrastructure
  database/        Aurora Serverless v2 database
  agents/          Multi-agent Lambda + SQS infrastructure
  frontend/        API Lambda, CloudFront, frontend S3 hosting
  monitoring/      CloudWatch dashboards and alarms

scripts/
  run_local.py  Local API + frontend runner
  deploy.py     Frontend deployment helper
  destroy.py    Cleanup helper
```

## Deployment notes

The Terraform directories are intentionally independent so each infrastructure layer can be planned, deployed, and destroyed separately. For the complete application, deploy them in order:

1. `terraform/embedding`
2. `terraform/ingestion`
3. `terraform/researcher`
4. `terraform/database`
5. `terraform/agents`
6. `terraform/frontend`
7. `terraform/monitoring`

`terraform/monitoring` is the final observability layer. The full application deployment spans all seven directories.

Each directory uses local Terraform state. Do not commit `terraform.tfstate`, `terraform.tfvars`, `.env`, `.env.local`, generated Lambda zip files, or AWS/Clerk/OpenAI/Polygon/LangFuse credentials.

## Local development

Python commands should be run with `uv` from the relevant project directory.

```bash
# API + frontend local development
cd scripts
uv run run_local.py
```

Frontend dependencies live under `frontend/`:

```bash
cd frontend
npm install
npm run build
```

Agent tests support two execution modes:

- `test_simple.py` uses local/mock execution
- `test_full.py` invokes deployed AWS resources

Example:

```bash
cd backend/planner
uv run test_simple.py
```

## Configuration

Start from the sample environment file:

```bash
cp .env.example .env
```

Then populate the AWS, Clerk, OpenAI, Polygon, and optional LangFuse values created during deployment.

For Terraform, copy the relevant example file in each deployment directory:

```bash
cp terraform.tfvars.example terraform.tfvars
```

## Cost and cleanup

This project creates real AWS resources. Aurora Serverless v2 and always-enabled schedules are the main costs to watch.

When not actively using the app, destroy resources in reverse order:

```bash
cd terraform/monitoring && terraform destroy
cd ../frontend && terraform destroy
cd ../agents && terraform destroy
cd ../database && terraform destroy
cd ../researcher && terraform destroy
cd ../ingestion && terraform destroy
cd ../embedding && terraform destroy
```

Always verify the AWS Billing and Cost Explorer screens after deployments and cleanup.

## Security checklist before publishing

- Rotate any API key that was ever committed or pasted into a tracked file.
- Confirm `.env`, `.env.local`, `terraform.tfvars`, and `terraform.tfstate*` are not tracked.
- Avoid publishing generated deployment packages unless they are intentionally required.
- Run a credential scanner before publishing changes.
