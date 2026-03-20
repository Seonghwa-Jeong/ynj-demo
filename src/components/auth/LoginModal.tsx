import { useState } from 'react'
import { X, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import type { User } from '../../types'
import { trackLoginCompleted, trackLoginFailed, trackRegisterStarted } from '../../amplitude/events'

// Demo: find or create user in localStorage
function findOrCreateUser(email: string, password: string): User | null {
  const stored = localStorage.getItem('demo-users')
  const users: User[] = stored ? JSON.parse(stored) : []
  const found = users.find((u) => u.email === email)
  if (!found) return null
  // simple demo — accept any non-empty password
  if (!password) return null
  return found
}

export default function LoginModal() {
  const { isLoginModalOpen, closeLoginModal, openRegisterModal, login } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isLoginModalOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.')
      return
    }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))

    const user = findOrCreateUser(email, password)
    if (!user) {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      trackLoginFailed('invalid_credentials')
      setLoading(false)
      return
    }

    await login(user)
    trackLoginCompleted('email')
    setLoading(false)
    setEmail('')
    setPassword('')
  }

  const handleSwitchToRegister = () => {
    trackRegisterStarted()
    openRegisterModal()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={closeLoginModal}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">로그인</h2>
          <button onClick={closeLoginModal} className="text-gray-400 hover:text-gray-600">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이메일</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="이메일 주소 입력"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호 입력"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary pr-10"
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-60">
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          계정이 없으신가요?{' '}
          <button onClick={handleSwitchToRegister} className="text-primary font-bold hover:underline">
            회원가입
          </button>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-blue-600">
          <strong>데모 안내:</strong> 회원가입 후 로그인하세요. 가입된 이메일로 로그인하시면 됩니다.
        </div>
      </div>
    </div>
  )
}
