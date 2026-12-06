import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, LogIn, Utensils, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleRoleRedirect = (role) => {
    if (role === 'super_admin') {
      navigate('/super-admin/dashboard');
    } else if (role === 'owner' || role === 'manager') {
      navigate('/admin/dashboard');
    } else if (role === 'kitchen') {
      navigate('/staff/kitchen');
    } else if (role === 'waiter') {
      navigate('/staff/waiter');
    } else if (role === 'cashier') {
      navigate('/staff/cashier');
    } else {
      navigate('/admin/dashboard');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      addToast({
        title: 'Authentication Successful',
        message: `Signed in as ${data.user.name}.`,
        type: 'success'
      });
      handleRoleRedirect(data.user.role);
    } catch (err) {
      addToast({
        title: 'Sign In Failed',
        message: err.response?.data?.message || 'Invalid email or password. Please verify your credentials.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-14 sm:py-20 max-w-md mx-auto px-4 space-y-6">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <div className="w-11 h-11 rounded-xl bg-[#16161a] border border-[#26262e] flex items-center justify-center text-zinc-200 mx-auto shadow-sm">
          <Utensils className="w-5 h-5 text-[#d9531e]" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Sign in to TableFlow</h1>
        <p className="text-xs text-zinc-400 max-w-sm mx-auto">
          Access your restaurant operations portal, kitchen stations, or platform administrative dashboard
        </p>
      </div>

      {/* Production Login Form */}
      <div className="p-6 rounded-2xl bg-[#131316] border border-[#22222a] shadow-elevated space-y-4">
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-300 text-xs mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="name@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold text-zinc-300 text-xs">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#0f0f12] border border-[#262630] focus:border-[#d9531e] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-zinc-400 hover:text-zinc-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-[#0f0f12] border-[#262630] text-[#d9531e] focus:ring-0"
              />
              <span>Remember me</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-[#d9531e] hover:bg-[#c24413] text-white font-semibold text-xs flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50 shadow-sm mt-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-[#1e1e26] text-center">
          <p className="text-zinc-400 text-xs">
            Want to register your dining establishment?{' '}
            <Link to="/register" className="text-[#d9531e] font-semibold hover:underline">
              Create Partner Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
