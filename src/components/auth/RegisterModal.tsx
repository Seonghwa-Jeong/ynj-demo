import { useState } from 'react'
import { X, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import type { User } from '../../types'
import { trackLoginStarted, trackRegisterCompleted } from '../../amplitude/events'

function saveUser(user: User) {
  const stored = localStorage.getItem('demo-users')
  const users: User[] = stored ? JSON.parse(stored) : []
  users.push(user)
  localStorage.setItem('demo-users', JSON.stringify(users))
}

function emailExists(email: string): boolean {
  const stored = localStorage.getItem('demo-users')
  const users: User[] = stored ? JSON.parse(stored) : []
  return users.some((u) => u.email === email)
}

export default function RegisterModal() {
  const { isRegisterModalOpen, closeRegisterModal, openLoginModal, login } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isRegisterModalOpen) return null

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) {
      setError('모든 필수 항목을 입력해주세요.')
      return
    }
    if (form.password.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }
    if (emailExists(form.email)) {
      setError('이미 사용 중인 이메일입니다.')
      return
    }

    setLoading(true)
    await new Promise((r) => setTimeout(r, 700))

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: form.email,
      name: form.name,
      phone: form.phone,
      grade: 'bronze',
      point: 1000,
      createdAt: new Date().toISOString(),
    }

    saveUser(newUser)
    trackRegisterCompleted('email')
    await login(newUser)
    setLoading(false)
    setForm({ name: '', email: '', password: '', phone: '' })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={closeRegisterModal}>
      <div className="bg-white rounded-2xl w-full max-w-md mx-4 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">회원가입</h2>
          <button onClick={closeRegisterModal} className="text-gray-400 hover:text-gray-600">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이름 <span className="text-red-500">*</span></label>
            <input type="text" value={form.name} onChange={handleChange('name')} placeholder="이름 입력"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">이메일 <span className="text-red-500">*</span></label>
            <input type="email" value={form.email} onChange={handleChange('email')} placeholder="이메일 주소 입력"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 <span className="text-red-500">*</span></label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={handleChange('password')}
                placeholder="6자 이상 입력"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary pr-10" />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">휴대폰 번호</label>
            <input type="tel" value={form.phone} onChange={handleChange('phone')} placeholder="010-0000-0000"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button type="submit" disabled={loading}
            className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-60">
            {loading ? '가입 중...' : '가입하기'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          이미 계정이 있으신가요?{' '}
          <button onClick={() => { trackLoginStarted(); openLoginModal() }} className="text-primary font-bold hover:underline">
            로그인
          </button>
        </div>

        <p className="mt-3 text-xs text-gray-400 text-center">
          가입 시 이용약관 및 개인정보처리방침에 동의합니다.
        </p>
      </div>
    </div>
  )
}
