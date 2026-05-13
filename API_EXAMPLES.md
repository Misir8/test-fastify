# API Examples - Curl Commands

## Health Check

```bash
curl http://localhost:3000/health
```

## Jobs API

### Get all jobs
```bash
curl http://localhost:3000/jobs
```

### Get jobs with filters
```bash
# Filter by status
curl "http://localhost:3000/jobs?status=SCHEDULED"

# With pagination
curl "http://localhost:3000/jobs?limit=10&offset=0"

# Multiple filters
curl "http://localhost:3000/jobs?status=IN_PROGRESS&limit=5"
```

### Get single job
```bash
# Replace JOB_ID with actual job ID from seed data
curl http://localhost:3000/jobs/JOB_ID
```

### Create new job
```bash
curl -X POST http://localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Emergency Plumbing",
    "description": "Fix burst pipe",
    "scheduledAt": "2026-05-14T10:00:00Z",
    "address": "789 Emergency St, San Francisco, CA",
    "latitude": 37.7749,
    "longitude": -122.4194,
    "estimatedPrice": 250.00,
    "clientId": "seed-client-1"
  }'
```

### Update job status
```bash
# Replace JOB_ID with actual job ID
curl -X PATCH http://localhost:3000/jobs/JOB_ID \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

### Complete job with final price
```bash
# Replace JOB_ID with actual job ID
curl -X PATCH http://localhost:3000/jobs/JOB_ID \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED",
    "finalPrice": 275.00,
    "completedAt": "2026-05-13T15:30:00Z"
  }'
```

### Delete job
```bash
# Replace JOB_ID with actual job ID
curl -X DELETE http://localhost:3000/jobs/JOB_ID
```

## Clients API

### Get all clients
```bash
curl http://localhost:3000/clients
```

### Get single client with job history
```bash
# Replace CLIENT_ID with actual client ID
curl http://localhost:3000/clients/seed-client-1
```

### Create new client
```bash
# First, get a company ID from existing data
curl http://localhost:3000/clients | jq '.[0].companyId'

# Then create client (replace COMPANY_ID)
curl -X POST http://localhost:3000/clients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "+1-555-9999",
    "address": "456 New St, Los Angeles, CA",
    "companyId": "COMPANY_ID"
  }'
```

### Update client
```bash
# Replace CLIENT_ID with actual client ID
curl -X PATCH http://localhost:3000/clients/CLIENT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newemail@example.com",
    "phone": "+1-555-8888"
  }'
```

### Delete client
```bash
# Replace CLIENT_ID with actual client ID
curl -X DELETE http://localhost:3000/clients/CLIENT_ID
```

## Pretty Print JSON (with jq)

If you have `jq` installed, you can pretty-print responses:

```bash
curl http://localhost:3000/jobs | jq '.'
curl http://localhost:3000/clients | jq '.data'
```

## Get IDs from seed data

```bash
# Get all job IDs
curl http://localhost:3000/jobs | jq '.data[].id'

# Get all client IDs
curl http://localhost:3000/clients | jq '.data[].id'

# Get first job details
curl http://localhost:3000/jobs | jq '.data[0]'
```

## Testing Workflow

1. **Get all jobs:**
```bash
curl http://localhost:3000/jobs | jq '.'
```

2. **Get a job ID from the response and fetch details:**
```bash
JOB_ID=$(curl -s http://localhost:3000/jobs | jq -r '.data[0].id')
curl http://localhost:3000/jobs/$JOB_ID | jq '.'
```

3. **Update the job:**
```bash
curl -X PATCH http://localhost:3000/jobs/$JOB_ID \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}' | jq '.'
```

4. **Complete the job:**
```bash
curl -X PATCH http://localhost:3000/jobs/$JOB_ID \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED",
    "finalPrice": 200.00,
    "completedAt": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'"
  }' | jq '.'
```

## Swagger Documentation

Open in browser: **http://localhost:3000/docs**

Note: The "Try it out" button in Swagger UI may not work due to CORS limitations in the browser. Use curl commands above for testing instead.

## Error Responses

All errors follow a consistent format with error codes:

### 404 Not Found
```bash
# Try to get non-existent job
curl http://localhost:3000/jobs/invalid-id
```

Response:
```json
{
  "error": "Not Found",
  "message": "JOB_NOT_FOUND",
  "statusCode": 404,
  "details": {
    "id": "invalid-id"
  }
}
```

### 400 Validation Error
```bash
# Try to create job without required fields
curl -X POST http://localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test"
  }'
```

Response:
```json
{
  "error": "Validation Error",
  "message": "Request validation failed",
  "statusCode": 400,
  "details": [
    {
      "field": "scheduledAt",
      "message": "Required",
      "code": "invalid_type"
    },
    {
      "field": "address",
      "message": "Required",
      "code": "invalid_type"
    },
    {
      "field": "clientId",
      "message": "Required",
      "code": "invalid_type"
    }
  ]
}
```

### Error Codes Reference

#### Job Errors
- `JOB_NOT_FOUND` - Job with specified ID not found
- `JOB_CLIENT_NOT_FOUND` - Client with specified ID not found
- `JOB_USER_NOT_FOUND` - User with specified ID not found
- `JOB_INVALID_STATUS` - Invalid job status provided
- `JOB_ALREADY_COMPLETED` - Job is already completed
- `JOB_CANNOT_DELETE_IN_PROGRESS` - Cannot delete job that is in progress

#### Client Errors
- `CLIENT_NOT_FOUND` - Client with specified ID not found
- `CLIENT_COMPANY_NOT_FOUND` - Company with specified ID not found
- `CLIENT_ALREADY_EXISTS` - Client already exists
- `CLIENT_HAS_ACTIVE_JOBS` - Cannot delete client with active jobs

#### Common Errors
- `VALIDATION_FAILED` - Request validation failed
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `BAD_REQUEST` - Invalid request
- `CONFLICT` - Resource conflict
- `INTERNAL_SERVER_ERROR` - Server error
