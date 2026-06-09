'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestPage() {
  const [status, setStatus] = useState('正在连接...')
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    testConnection()
  }, [])

  const testConnection = async () => {
    try {
      const supabase = createClient()

      // 测试查询用户
      const { data: users, error: usersError } = await supabase
        .from('users')
        .select('count', { count: 'exact', head: true })

      if (usersError) {
        setStatus(`用户查询失败: ${usersError.message}`)
        return
      }

      // 测试查询盲盒
      const { data: boxes, error: boxesError } = await supabase
        .from('boxes')
        .select('count', { count: 'exact', head: true })

      if (boxesError) {
        setStatus(`盲盒查询失败: ${boxesError.message}`)
        return
      }

      setStatus('✅ 数据库连接成功！')
      setData({
        users: users,
        boxes: boxes,
      })
    } catch (error: any) {
      setStatus(`错误: ${error.message}`)
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">数据库连接测试</h1>

        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-lg mb-4">{status}</p>

          {data && (
            <div className="space-y-2">
              <p>用户数: {JSON.stringify(data.users)}</p>
              <p>盲盒数: {JSON.stringify(data.boxes)}</p>
            </div>
          )}
        </div>

        <button
          onClick={testConnection}
          className="mt-4 px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
        >
          重新测试
        </button>

        <div className="mt-8">
          <a href="/" className="text-blue-500 underline">
            返回首页
          </a>
        </div>
      </div>
    </div>
  )
}
