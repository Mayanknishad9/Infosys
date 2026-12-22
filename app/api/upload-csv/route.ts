import { writeFile, mkdir } from "fs/promises"
import { basename, join } from "path"
import { type NextRequest, NextResponse } from "next/server"

const MAX_BYTES = 50 * 1024 * 1024

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file is CSV
    if (!file.name.toLowerCase().endsWith(".csv")) {
      return NextResponse.json({ error: "Only CSV files are allowed" }, { status: 400 })
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File is larger than 50 MB" }, { status: 413 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Create directory if it doesn't exist
    const uploadDir = join(process.cwd(), "data", "uploads") // not under public/: uploads must not be served
    await mkdir(uploadDir, { recursive: true })

    // Save file
    // basename strips "../" so the name cannot escape uploadDir
    const filename = basename(file.name.replace(/\\/g, "/"))
    const filePath = join(uploadDir, filename)
    await writeFile(filePath, new Uint8Array(bytes))

    // Parse CSV to get preview data
    const csvText = buffer.toString("utf-8")
    const lines = csvText.trim().split(/\r?\n/)
    const headers = lines[0].split(",").map((h) => h.trim())
    const rowCount = lines.length - 1

    console.log("[v0] CSV uploaded:", filename, "Rows:", rowCount, "Columns:", headers.length)

    return NextResponse.json({
      success: true,
      filename,
      rows: rowCount,
      columns: headers,
    })
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}
