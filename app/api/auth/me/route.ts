import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import fs from "fs"
import path from "path"

export async function GET(request: Request) {
  try {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get("user-session")

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const userId = sessionCookie.value
    const dataPath = path.join(process.cwd(), "data", "users.json")
    
    if (!fs.existsSync(dataPath)) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    const fileData = fs.readFileSync(dataPath, "utf-8")
    const users = fileData ? JSON.parse(fileData) : []

    const user = users.find((u: any) => u.id === userId)

    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 })
    }

    // Return sanitized user object
    return NextResponse.json({ 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email 
      } 
    }, { status: 200 })
    
  } catch (error) {
    console.error("Auth Me Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
