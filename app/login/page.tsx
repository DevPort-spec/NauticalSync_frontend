// app/login/page.tsx
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import { authService } from '@/lib/api/services/auth.service';
import { 
  Compass, 
  Mail, 
  Lock, 
  ArrowRight, 
  Briefcase, 
  Anchor,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Check
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAppStore();
  
  const [role, setRole] = useState<'seafarer' | 'recruiter'>('seafarer');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // Login
      const response = await authService.login({
        email: formData.email,
        password: formData.password,
      });

      // Store auth data in Zustand store
      login(response.data.data, response.data.token);

      // Redirect based on user role
      const userRole = response.data.data.role;
      if (userRole === 'seafarer') {
        router.push('/dashboard/seafarer');
      } else if (userRole === 'recruiter') {
        router.push('/dashboard/employer');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      // Handle errors
      const errorMessage = err.response?.data?.message || 'An error occurred. Please try again.';
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-[#e6f1ff] font-sans flex overflow-hidden selection:bg-[#64ffda] selection:text-[#0a192f]">
      
      {/* Left Side: Immersive Visuals */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#112240] flex-col justify-between p-12 group">
        
        {/* Parallax Background */}
        <div 
          className="absolute inset-0 opacity-30 bg-cover bg-center transition-transform duration-[10s] ease-in-out group-hover:scale-110"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1497515114629-f71d768fd07c?q=80&w=2000&auto=format&fit=crop')` 
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a192f]/95 via-[#112240]/90 to-[#0a192f]/80"></div>
        
        {/* Animated Particles */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-white rounded-full animate-ping"></div>
          <div className="absolute top-3/4 right-1/3 w-1.5 h-1.5 bg-[#64ffda] rounded-full animate-pulse"></div>
          <div className="absolute bottom-1/4 left-1/2 w-1 h-1 bg-white rounded-full animate-ping delay-700"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 animate-in slide-in-from-left-10 duration-1000 fade-in">
          <div className="flex items-center gap-3 mb-8">
            <div className="relative">
              <Compass className="text-[#64ffda] w-10 h-10 animate-spin-slow" />
              <div className="absolute inset-0 bg-[#64ffda] blur-lg opacity-40 rounded-full"></div>
            </div>
            <span className="font-bold text-2xl tracking-tight text-white">
              Nautical<span className="text-[#64ffda]">Sync</span>
            </span>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-5xl font-bold leading-tight text-white drop-shadow-lg transition-all duration-500 min-h-[120px]">
              {role === 'seafarer' ? (
                <span className="animate-in fade-in slide-in-from-bottom-4 duration-500 block">
                  Welcome <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#64ffda] to-teal-200">Back</span>
                </span>
              ) : (
                <span className="animate-in fade-in slide-in-from-bottom-4 duration-500 block">
                  Welcome <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#64ffda] to-teal-200">Back</span>
                </span>
              )}
            </h2>
            
            <p className="text-[#8892b0] text-lg leading-relaxed max-w-md">
              {role === 'seafarer' 
                ? "Continue your journey to find the perfect maritime opportunity."
                : "Sign in to manage your recruitment and connect with talented seafarers."
              }
            </p>

            {/* Benefits List */}
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-3 text-[#ccd6f6]">
                <div className="w-6 h-6 rounded-full bg-[#64ffda]/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-[#64ffda]" />
                </div>
                <span>Secure and encrypted</span>
              </div>
              <div className="flex items-center gap-3 text-[#ccd6f6]">
                <div className="w-6 h-6 rounded-full bg-[#64ffda]/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-[#64ffda]" />
                </div>
                <span>Access from anywhere</span>
              </div>
              <div className="flex items-center gap-3 text-[#ccd6f6]">
                <div className="w-6 h-6 rounded-full bg-[#64ffda]/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-[#64ffda]" />
                </div>
                <span>Real-time notifications</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="relative z-10 grid grid-cols-3 gap-6 text-center animate-in slide-in-from-bottom-10 duration-1000 delay-300 fade-in">
          <div>
            <div className="text-3xl font-bold text-[#64ffda]">10k+</div>
            <div className="text-[#8892b0] text-sm mt-1">Seafarers</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#64ffda]">500+</div>
            <div className="text-[#8892b0] text-sm mt-1">Companies</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#64ffda]">98%</div>
            <div className="text-[#8892b0] text-sm mt-1">Success Rate</div>
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-in slide-in-from-right-10 duration-1000 fade-in">
          
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-8">
            <Compass className="text-[#64ffda] w-8 h-8" />
            <span className="font-bold text-xl text-white">
              Nautical<span className="text-[#64ffda]">Sync</span>
            </span>
          </div>

          {/* Role Toggle */}
          <div className="flex gap-2 p-1 bg-[#112240] rounded-lg border border-[#233554]">
            <button
              type="button"
              onClick={() => setRole('seafarer')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-all duration-300 ${
                role === 'seafarer'
                  ? 'bg-[#64ffda] text-[#0a192f] shadow-lg shadow-[#64ffda]/20'
                  : 'text-[#8892b0] hover:text-[#e6f1ff]'
              }`}
            >
              <Anchor className="w-4 h-4" />
              Seafarer
            </button>
            <button
              type="button"
              onClick={() => setRole('recruiter')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-all duration-300 ${
                role === 'recruiter'
                  ? 'bg-[#64ffda] text-[#0a192f] shadow-lg shadow-[#64ffda]/20'
                  : 'text-[#8892b0] hover:text-[#e6f1ff]'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Employer
            </button>
          </div>

          {/* Form Header */}
          <div className="text-center">
            <h3 className="text-3xl font-bold text-white mb-2">
              Sign In
            </h3>
            <p className="text-[#8892b0]">
              Enter your credentials to access your account
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-11 pr-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                  placeholder="john.doe@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-[#ccd6f6]">
                  Password
                </label>
                <Link 
                  href="/forgot-password"
                  className="text-sm text-[#64ffda] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-11 pr-12 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8892b0] hover:text-[#64ffda] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#233554] bg-[#112240] text-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20"
              />
              <label htmlFor="remember" className="text-sm text-[#8892b0]">
                Remember me for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#64ffda] text-[#0a192f] py-3 px-6 rounded-lg font-semibold hover:bg-[#52d4c2] transition-all duration-300 shadow-lg shadow-[#64ffda]/20 hover:shadow-[#64ffda]/40 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#233554]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#0a192f] text-[#8892b0]">
                New to NauticalSync?
              </span>
            </div>
          </div>

          {/* Register Link */}
          <div className="text-center">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 text-[#64ffda] hover:underline font-medium transition-colors"
            >
              Create a free account
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}