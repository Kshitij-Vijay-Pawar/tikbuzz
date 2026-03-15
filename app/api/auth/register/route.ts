import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const dataPath = path.join(process.cwd(), "data", "users.json")
    let users = []
    
    if (fs.existsSync(dataPath)) {
      const fileData = fs.readFileSync(dataPath, "utf-8")
      if (fileData) {
        users = JSON.parse(fileData)
      }
    }

    if (users.some((u: any) => u.email === email)) {
      return NextResponse.json({ error: "User with this email already exists" }, { status: 409 })
    }

    const newUser = {
      id: `USR${Date.now()}`,
      name,
      email,
      password, // Note: storing plaintext as requested for this college project
      bookings: []
    }

    users.push(newUser)
    
    // Ensure data directory exists
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    fs.writeFileSync(dataPath, JSON.stringify(users, null, 2))

    // Set cookie
    const response = NextResponse.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email } })
    response.cookies.set("user-session", newUser.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7 // 1 week
    })

    return response
  } catch (error) {
    console.error("Register Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
