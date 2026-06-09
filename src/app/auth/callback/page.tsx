'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AuthCallback() {
  const router = useRouter()
  const [message, setMessage] = useState('正在验证您的邮箱...')

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()

    // 监听认证状态变化
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return
      if (session) {
        setMessage('验证成功！正在跳转...')
        router.push('/')
      }
    })

    // 也尝试立即获取 session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return
      if (session) {
        setMessage('验证成功！正在跳转...')
        router.push('/')
      }
    })

    // 超时处理：如果 5 秒后还没成功，说明可能出了问题
    const timeout = setTimeout(() => {
      if (cancelled) return
      setMessage('验证超时，正在跳转到登录页...')
      router.push('/auth/login?error=timout')
    }, 5000)

    return () => {
      cancelled = true
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center warm-gradient dark:warm-gradient-dark">
      <div className="text-center">
        <div className="animate-float mb-4">
          <div className="text-4xl">📦</div>
        </div>
        <p className="text-lg text-gray-600">{message}</p>
      </div>
    </div>
  )
}
