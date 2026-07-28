"use server"

import { signIn, signOut } from "@/lib/auth"

export async function loginAction(formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      redirect: false,
    })
    return { success: true }
  } catch {
    return { success: false, error: "Credenciales inválidas" }
  }
}

export async function registerAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  })

  if (!res.ok) {
    const data = await res.json()
    return { success: false, error: data.error }
  }

  await signIn("credentials", { email, password, redirect: false })
  return { success: true }
}

export async function logoutAction() {
  await signOut({ redirect: false })
}
