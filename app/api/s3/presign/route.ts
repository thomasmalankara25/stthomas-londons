import { randomUUID } from "node:crypto"
import { type NextRequest, NextResponse } from "next/server"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { isAdminRequest } from "@/lib/require-admin"

const REGION = process.env.AWS_REGION || "us-east-2"
const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || "thomasbucket26"
const EXPIRES_IN = 300
const MAX_BYTES = 15 * 1024 * 1024

// SVG is left out on purpose: it can carry scripts.
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ error: "Please sign in as an administrator" }, { status: 401 })
    }

    const body = await request.json().catch(() => null)
    const contentType = body?.contentType
    const size = body?.size

    if (typeof contentType !== "string" || !Object.hasOwn(EXTENSIONS, contentType)) {
      return NextResponse.json({ error: "Please choose a JPG, PNG, WebP, GIF or AVIF picture" }, { status: 400 })
    }
    if (!Number.isInteger(size) || size <= 0 || size > MAX_BYTES) {
      return NextResponse.json({ error: "Pictures can be up to 15 MB" }, { status: 400 })
    }

    // Set these in Vercel > Settings > Environment Variables. Never write them in code.
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
    if (!accessKeyId || !secretAccessKey) {
      console.error("AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY is not set")
      return NextResponse.json({ error: "Picture uploads are not set up yet" }, { status: 503 })
    }

    const client = new S3Client({
      region: REGION,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
    })

    const objectKey = `uploads/${Date.now()}-${randomUUID()}.${EXTENSIONS[contentType]}`
    const presignedUrl = await getSignedUrl(
      client,
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: objectKey,
        ContentType: contentType,
        ContentLength: size,
        ACL: "public-read",
      }),
      // Signing these means S3 refuses any other type or size.
      { expiresIn: EXPIRES_IN, signableHeaders: new Set(["host", "content-type", "content-length"]) },
    )

    return NextResponse.json({ success: true, presignedUrl, objectKey, expiresIn: EXPIRES_IN })
  } catch (error) {
    console.error("Error generating presigned URL:", error)
    return NextResponse.json({ error: "Failed to prepare the upload" }, { status: 500 })
  }
}
