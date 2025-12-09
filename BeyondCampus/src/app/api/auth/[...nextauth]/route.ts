import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          // Sign in with Supabase Auth
          const { data, error } = await supabase.auth.signInWithPassword({
            email: credentials.email,
            password: credentials.password,
          })

          if (error || !data.user) {
            return null
          }

          // Get user metadata
          const firstName = data.user.user_metadata?.first_name || ''
          const lastName = data.user.user_metadata?.last_name || ''

          // Get user from users table for onboarding status
          const { data: userData } = await supabase
            .from('users')
            .select('onboarding_completed')
            .eq('id', data.user.id)
            .single()

          return {
            id: data.user.id,
            email: data.user.email!,
            name: `${firstName} ${lastName}`.trim() || data.user.email,
            onboardingCompleted: userData?.onboarding_completed || false,
          }
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: 'jwt' as const,
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        token.onboardingCompleted = user.onboardingCompleted
      }

      // When session is updated, refresh user data from database
      if (trigger === 'update' && token.id) {
        const { data: userData } = await supabase
          .from('users')
          .select('onboarding_completed')
          .eq('id', token.id as string)
          .single()

        if (userData) {
          token.onboardingCompleted = userData.onboarding_completed
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.onboardingCompleted = token.onboardingCompleted as boolean
      }
      return session
    }
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup',
  }
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }