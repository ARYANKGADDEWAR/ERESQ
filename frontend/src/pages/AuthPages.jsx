import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Zap, Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, MapPin } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button, Input } from '@/components/ui'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['user', 'donor', 'ambulance_driver', 'hospital_admin', 'oxygen_supplier', 'volunteer']),
})

const ROLES = [
  { id: 'user', label: 'Normal User', emoji: '👤', desc: 'Find emergency resources' },
  { id: 'donor', label: 'Blood Donor', emoji: '🩸', desc: 'Donate blood in emergencies' },
  { id: 'ambulance_driver', label: 'Ambulance', emoji: '🚑', desc: 'Respond to SOS calls' },
  { id: 'hospital_admin', label: 'Hospital', emoji: '🏥', desc: 'Manage hospital resources' },
  { id: 'oxygen_supplier', label: 'O₂ Supplier', emoji: '🫁', desc: 'Supply oxygen cylinders' },
  { id: 'volunteer', label: 'Volunteer', emoji: '🤝', desc: 'Community emergency help' },
]

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6 hex-bg">
      {/* Background glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/6 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <motion.div className="text-center mb-8" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-red">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-xl font-black text-white tracking-tight">ERESQ</p>
              <p className="text-xs text-gray-500">Emergency Resource Locator</p>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-white mb-1">{title}</h1>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </motion.div>

        <motion.div
          className="glass-card-elevated p-8"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          {children}
        </motion.div>

        <p className="text-center text-[11px] text-gray-600 mt-6">
          🔒 Secured with JWT Auth + bcrypt encryption
        </p>
      </div>
    </div>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPwd, setShowPwd] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data) => {
    try {
      const user = await login(data.email, data.password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      // Error already toasted by API interceptor
    }
  }

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to access the emergency platform">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              {...register('email')}
              type="email"
              placeholder="you@example.com"
              className={clsx('input-field pl-10', errors.email && 'border-red-500/50')}
            />
          </div>
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              {...register('password')}
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••"
              className={clsx('input-field pl-10 pr-10', errors.password && 'border-red-500/50')}
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="w-3.5 h-3.5 accent-red-500" />
            <span className="text-xs text-gray-400">Remember me</span>
          </label>
          <Link to="/forgot-password" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">Forgot password?</Link>
        </div>

        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full mt-2">
          Sign In <ArrowRight className="w-4 h-4" />
        </Button>

        {/* Demo credentials */}
        <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-2">Demo Credentials</p>
          {[
            { role: 'Admin', email: 'admin@eresq.in', pwd: 'admin123' },
            { role: 'User', email: 'user@eresq.in', pwd: 'user1234' },
            { role: 'Driver', email: 'driver@eresq.in', pwd: 'driver12' },
          ].map(c => (
            <div key={c.role} className="flex items-center gap-2 text-[10px] text-gray-500">
              <span className="font-bold text-gray-400 w-12">{c.role}</span>
              <span>{c.email}</span>
              <span className="text-gray-600">/ {c.pwd}</span>
            </div>
          ))}
        </div>
      </form>

      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 border-t border-white/[0.07]" />
        <span className="text-[11px] text-gray-600">OR</span>
        <div className="flex-1 border-t border-white/[0.07]" />
      </div>

      <p className="text-center text-sm text-gray-500">
        Don't have an account?{' '}
        <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">Create account</Link>
      </p>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPwd, setShowPwd] = useState(false)
  const [selectedRole, setSelectedRole] = useState('user')

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'user' },
  })

  const onRoleSelect = (roleId) => {
    setSelectedRole(roleId)
    setValue('role', roleId)
  }

  const onSubmit = async (data) => {
    try {
      const user = await registerUser(data)
      toast.success(`Welcome to ERESQ, ${user.name}!`)
      navigate('/dashboard')
    } catch {}
  }

  return (
    <AuthLayout title="Create Account" subtitle="Join the emergency response network">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Full Name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input {...register('name')} placeholder="Rahul Sharma" className={clsx('input-field pl-10', errors.name && 'border-red-500/50')} />
          </div>
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input {...register('email')} type="email" placeholder="you@example.com" className={clsx('input-field pl-10', errors.email && 'border-red-500/50')} />
            </div>
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input {...register('phone')} placeholder="+91 9876543210" className={clsx('input-field pl-10', errors.phone && 'border-red-500/50')} />
            </div>
            {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Select Your Role</label>
          <input type="hidden" {...register('role')} />
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map(role => (
              <button
                key={role.id}
                type="button"
                onClick={() => onRoleSelect(role.id)}
                className={clsx(
                  'p-3 rounded-xl border text-left transition-all duration-200',
                  selectedRole === role.id
                    ? 'border-cyan-500/40 bg-cyan-500/10 text-white'
                    : 'border-white/[0.07] bg-white/[0.02] text-gray-400 hover:border-white/[0.12] hover:text-gray-200'
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">{role.emoji}</span>
                  <div>
                    <p className="text-xs font-bold leading-none">{role.label}</p>
                    <p className="text-[10px] text-gray-600 mt-0.5">{role.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          {errors.role && <p className="text-xs text-red-400 mt-1">{errors.role.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              {...register('password')}
              type={showPwd ? 'text' : 'password'}
              placeholder="Min 8 characters"
              className={clsx('input-field pl-10 pr-10', errors.password && 'border-red-500/50')}
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
        </div>

        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="w-full mt-2">
          Create Account <ArrowRight className="w-4 h-4" />
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
