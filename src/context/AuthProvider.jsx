import { useEffect, useState } from "react"
import supabase from "../lib/supabase.js"
import { AuthContext } from "./AuthContext.js"
import toast from "react-hot-toast"

async function saveGoogleRefreshToken(session) {
    const refreshToken = session?.provider_refresh_token
    if(!refreshToken) return

    try {
        const { error } = await supabase.from("user_google_tokens").upsert({
            user_id: session.user.id,
            refresh_token: refreshToken,
            google_email: session.user.email,
            updated_at: new Date().toISOString(),
        }, { onConflict: "user_id"})

        if(error) {
            console.error("Failed Save Refresh Token", error.message)
        }
    } catch (error) {
        console.error("Error Token Persistance", error)
    }
}

export function AuthProvider({children}) {
    const [user, setUser] = useState(null)
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session }}) => {
            setSession(session)
            setUser(session?.user ?? null)
            if(session) saveGoogleRefreshToken(session)
            setLoading(false)
        })

        const { data: { subscription }} = supabase.auth.onAuthStateChange(async (event, session) => {
            setSession(session)
            setUser(session?.user ?? null)
            setLoading(false)

            if((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session) {
                await saveGoogleRefreshToken(session)
            }
        })

        return () => subscription.unsubscribe()
    }, [])

    const loginWithGoogle = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/`,
                    scopes: "https://www.googleapis.com/auth/calendar.events",
                    queryParams: {
                        access_type: "offline",
                        prompt: "consent",
                    },
                },
            })

            if(error) throw error
        } catch (error) {
            toast.error(error.message || "Login With Google Failed")
            console.error("Login With Google Error", error)
        }
    }

    const logout = async () => {
        try {
            const { error } = await supabase.auth.signOut();

            if(error) throw error
            toast.success("Logout Success")
        } catch (error) {
            toast.error(error.message || "Logout Failed")
            console.error("Logout Error", error)
        }
    }

    return (
        <AuthContext.Provider
            value={{ user, session, loading, loginWithGoogle, logout}}
        >
            {!loading && children}
        </AuthContext.Provider>
    )
}
