import { NextResponse } from 'next/server'
import crypto from 'crypto'

const bucket = process.env.AWS_S3_BUCKET!
const region = process.env.AWS_REGION || 'us-east-1'

// Generate a simple S3 POST policy using AWS Signature v4 (manual minimal implementation)
export async function POST(req: Request) {
  const { filename, contentType } = await req.json()
  if (!bucket || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    return NextResponse.json({ error: 'S3 not configured' }, { status: 500 })
  }

  const key = `stl/${Date.now()}-${Math.random().toString(36).slice(2)}-${filename}`
  const credentials = getSigningCredentials(region)
  const url = `https://${bucket}.s3.${region}.amazonaws.com/`
  const policy = {
    expiration: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
    conditions: [
      { bucket },
      ["starts-with", "$key", "stl/"],
      { acl: 'private' },
      { success_action_status: '201' },
      ["starts-with", "$Content-Type", contentType?.split('/')?.[0] || '' ],
      ["content-length-range", 0, 1024 * 1024 * 100], // 100MB limit
      { 'x-amz-credential': credentials.credential },
      { 'x-amz-algorithm': 'AWS4-HMAC-SHA256' },
      { 'x-amz-date': credentials.amzDate }
    ]
  }
  const policyBase64 = Buffer.from(JSON.stringify(policy)).toString('base64')
  const signature = signV4(policyBase64, credentials)

  return NextResponse.json({
    url,
    key,
    fields: {
      key,
      acl: 'private',
      'Content-Type': contentType || 'application/octet-stream',
      'success_action_status': '201',
      'Policy': policyBase64,
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': credentials.credential,
      'X-Amz-Date': credentials.amzDate,
      'X-Amz-Signature': signature
    }
  })
}

function getSigningCredentials(region: string) {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID as string
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY as string
  const date = new Date()
  const amzDate = date.toISOString().replace(/[:-]|/g, '').slice(0, 15) + 'Z'
  const dateStamp = amzDate.slice(0, 8)
  const credential = `${accessKeyId}/${dateStamp}/${region}/s3/aws4_request`
  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp)
  const kRegion = hmac(kDate, region)
  const kService = hmac(kRegion, 's3')
  const kSigning = hmac(kService, 'aws4_request')
  return { amzDate, dateStamp, credential, signingKey: kSigning }
}

function hmac(key: string | Buffer, data: string) {
  return crypto.createHmac('sha256', key).update(data).digest()
}

function signV4(policyBase64: string, creds: { signingKey: Buffer }) {
  return crypto.createHmac('sha256', creds.signingKey).update(policyBase64).digest('hex')
}