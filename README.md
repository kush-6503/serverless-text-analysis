# Serverless Text Analysis on AWS

**Stack:** Python · AWS Lambda · S3 · CloudFront · CloudWatch · JavaScript

Web app that sends text to an AWS Lambda function and returns sentiment, entities, key phrases and readability statistics. Built as a Stevens CS524 (Cloud Computing) final project.

![Screenshot](docs/screenshot.png)

*Screenshot taken from a local run: the real Lambda handler with S3 replaced by an in-memory fake.*

## Architecture

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| CF[CloudFront] --> S3W[(S3 static site)]
  U -->|POST JSON| URL[Lambda Function URL] --> L[Python Lambda]
  L --> S3R[(S3 results/)]
  L --> CW[CloudWatch logs]
```

## How it works
- Analysis is **rule-based** (word lists and pattern matching), not a trained model or a managed AI service. Entity typing is approximate.
- Results are stored as timestamped JSON in S3.

## Run the tests
```bash
pip install -r requirements-dev.txt
python -m pytest -q tests
```

## Deploy
1. Create an S3 bucket and set `BUCKET_NAME` in `backend/lambda_function.py`.
2. Create a Python 3.12 Lambda with `s3:PutObject` on `results/*` only, and add a Function URL with CORS restricted to your site.
3. Set `API_URL` in `frontend/script.js`, upload `frontend/` to S3 and serve it through CloudFront.

## Course deployment
The CS524 version ran on AWS (AWS Academy lab) and is not a live service now.
- CloudWatch dashboard and error alarm for the Lambda function
- SNS topic with a confirmed email subscription for alerts
- Fixed a CORS failure caused by duplicate CORS headers

## Limitations
The course version used an unauthenticated Function URL. Add authentication, request-size limits and throttling before any public use.
