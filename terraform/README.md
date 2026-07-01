# Terraform Infrastructure

This directory contains Terraform configurations for the jd Financial Planner project.

## Structure

Each infrastructure layer has its own independent Terraform directory:

- **`embedding/`** - SageMaker serverless endpoint for embeddings
- **`ingestion/`** - S3 Vectors, Lambda, and API Gateway for document ingestion
- **`researcher/`** - App Runner service for the AI research agent
- **`database/`** - Aurora Serverless v2 PostgreSQL with the Data API
- **`agents/`** - Lambda functions and SQS orchestration for the agent system
- **`frontend/`** - API Lambda, CloudFront, and frontend hosting
- **`monitoring/`** - CloudWatch dashboards, alarms, and monitoring

## Key Design Decisions

### Why Separate Directories?

1. **Clear ownership**: Each directory represents one infrastructure boundary
2. **Independent deployment**: Layers can be updated without replacing the entire stack
3. **Reduced blast radius**: Changes remain scoped to a single state file
4. **Explicit dependencies**: Cross-layer values are supplied through variables

### Why Local State?

1. **Simplicity**: No need to set up and manage an S3 state bucket
2. **Zero Dependencies**: Can start deploying immediately without prerequisite infrastructure
3. **Cost Savings**: No S3 storage costs for state files
4. **Security**: State files are automatically gitignored

## Usage

For each infrastructure layer:

```bash
# Navigate to an infrastructure layer
cd terraform/embedding  # or another infrastructure layer

# Initialize Terraform (only needed once per directory)
terraform init

# Review what will be created
terraform plan

# Deploy the infrastructure
terraform apply

# Destroy the layer when it is no longer needed (optional)
terraform destroy
```

## Environment Variables

Some Terraform configurations require environment variables from your `.env` file:

- `OPENAI_API_KEY` - For the researcher agent (researcher layer)
- `jd_API_ENDPOINT` - API Gateway endpoint (from ingestion layer)
- `jd_API_KEY` - API key for ingestion (from ingestion layer)
- `AURORA_CLUSTER_ARN` - Aurora cluster ARN (from database layer)
- `AURORA_SECRET_ARN` - Secrets Manager ARN (from database layer)
- `VECTOR_BUCKET` - S3 Vectors bucket name (from ingestion layer)
- `BEDROCK_MODEL_ID` - Bedrock model to use (agent layer)

## State Management

- Each directory maintains its own `terraform.tfstate` file
- State files are stored locally (not in S3)
- All `*.tfstate` files are gitignored for security
- Back up state files before making major changes

## Production Considerations

For a team-managed production environment, consider:

- **Remote State**: Store state in S3 with state locking via DynamoDB
- **Modules**: Share common configurations across environments
- **Workspaces**: Manage multiple environments (dev, staging, prod)
- **CI/CD**: Automated deployment pipelines
- **Terragrunt**: Orchestrate multiple Terraform configurations

## Troubleshooting

If you encounter issues:

1. **State Conflicts**: Each directory has independent state. If you need to import existing resources:
   ```bash
   terraform import <resource_type>.<resource_name> <resource_id>
   ```

2. **Missing Dependencies**: Ensure earlier infrastructure layers are deployed and the required variables are configured

3. **Clean Slate**: To start over in any directory:
   ```bash
   terraform destroy  # Remove resources
   rm -rf .terraform terraform.tfstate*  # Clean local files
   terraform init  # Reinitialize
   ```
