// app/register/page.tsx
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
  User, 
  ArrowRight, 
  Briefcase, 
  Anchor,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Phone,
  Check,
  Calendar,
  MapPin,
  FileText,
  Shield,
  Award,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

// Multi-step form steps
type Step = 1 | 2 | 3 | 4;

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAppStore();
  
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [role, setRole] = useState<'seafarer' | 'recruiter'>('seafarer');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  
  // Form data matching the Seafarer schema
  const [formData, setFormData] = useState({
    // Authentication
    email: '',
    password: '',
    confirmPassword: '',
    role: 'seafarer',
    
    // Personal Information
    firstName: '',
    lastName: '',
    middleName: '',
    dateOfBirth: '',
    nationality: '',
    gender: '',
    
    // Contact Information
    phone: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    
    // Seafarer Identification (only for seafarer role)
    seamanBookNumber: '',
    passportNumber: '',
    passportExpiry: '',
    
    // Professional Details (only for seafarer role)
    rank: '',
    yearsOfExperience: '',
  });

  // Validation errors
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear errors when user starts typing
    if (error) setError('');
    if (validationErrors[e.target.name]) {
      setValidationErrors({
        ...validationErrors,
        [e.target.name]: '',
      });
    }
  };

  // Validate current step
  const validateStep = (step: Step): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      // Step 1: Account & Personal Info
      if (!formData.firstName.trim()) errors.firstName = 'First name is required';
      if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
      if (!formData.email.trim()) {
        errors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        errors.email = 'Invalid email format';
      }
      if (!formData.password) {
        errors.password = 'Password is required';
      } else if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
      if (!formData.confirmPassword) {
        errors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
      if (!formData.dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
      if (!formData.gender) errors.gender = 'Gender is required';
      if (!formData.nationality) errors.nationality = 'Nationality is required';
    }

    if (step === 2) {
      // Step 2: Contact Information
      if (!formData.phone.trim()) errors.phone = 'Phone number is required';
      if (!formData.country) errors.country = 'Country is required';
      if (!formData.city) errors.city = 'City is required';
    }

    if (step === 3 && role === 'seafarer') {
      // Step 3: Seafarer Identification (only for seafarers)
      if (!formData.seamanBookNumber.trim()) {
        errors.seamanBookNumber = 'Seaman book number is required';
      }
      if (!formData.passportNumber.trim()) {
        errors.passportNumber = 'Passport number is required';
      }
      if (!formData.passportExpiry) {
        errors.passportExpiry = 'Passport expiry date is required';
      }
    }

    if (step === 4 && role === 'seafarer') {
      // Step 4: Professional Details (only for seafarers)
      if (!formData.rank) errors.rank = 'Rank is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Navigate to next step
  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (role === 'recruiter' && currentStep === 2) {
        // Skip steps 3 & 4 for recruiters
        setCurrentStep(4);
      } else {
        setCurrentStep((prev) => Math.min(prev + 1, 4) as Step);
      }
    }
  };

  // Navigate to previous step
  const prevStep = () => {
    if (role === 'recruiter' && currentStep === 4) {
      // Skip steps 3 for recruiters going back
      setCurrentStep(2);
    } else {
      setCurrentStep((prev) => Math.max(prev - 1, 1) as Step);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!acceptedTerms) {
      setError('You must accept the terms and conditions');
      return;
    }

    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Prepare data for API
      const registrationData: any = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        middleName: formData.middleName || undefined,
        dateOfBirth: formData.dateOfBirth,
        nationality: formData.nationality,
        gender: formData.gender,
        phone: formData.phone,
        role: role,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          zipCode: formData.zipCode,
        },
      };

      // Add seafarer-specific fields
      if (role === 'seafarer') {
        registrationData.seamanBookNumber = formData.seamanBookNumber;
        registrationData.passportNumber = formData.passportNumber;
        registrationData.passportExpiry = formData.passportExpiry;
        registrationData.rank = formData.rank;
        
        if (formData.yearsOfExperience) {
          registrationData.yearsOfExperience = parseInt(formData.yearsOfExperience);
        }
      }

      // Register
      const response = await authService.register(registrationData);

      // Store auth data in Zustand store
      login(response.data.data, response.data.token);

      // Redirect based on role
      if (role === 'seafarer') {
        router.push('/dashboard/seafarer');
      } else {
        router.push('/dashboard/employer');
      }
    } catch (err: any) {
      // Handle errors
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.errors?.[0] ||
                          'An error occurred. Please try again.';
      setError(errorMessage);
      console.error('Registration error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Password strength indicator
  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: '', color: '' };
    
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-emerald-500'];

    return { strength, label: labels[strength], color: colors[strength] };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  // Calculate progress percentage
  const getProgress = () => {
    const totalSteps = role === 'seafarer' ? 4 : 2;
    const completedSteps = role === 'seafarer' ? currentStep - 1 : Math.min(currentStep - 1, 2);
    return (completedSteps / totalSteps) * 100;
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
            <h2 className="text-5xl font-bold leading-tight text-white drop-shadow-lg transition-all duration-500">
              {role === 'seafarer' ? (
                <span className="block">
                  Start Your <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#64ffda] to-teal-200">Maritime Journey</span>
                </span>
              ) : (
                <span className="block">
                  Build Your <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#64ffda] to-teal-200">Dream Team</span>
                </span>
              )}
            </h2>
            
            <p className="text-[#8892b0] text-lg leading-relaxed max-w-md">
              {role === 'seafarer' 
                ? "Create your professional seafarer profile and discover exciting maritime opportunities worldwide."
                : "Register your company and connect with skilled maritime professionals."
              }
            </p>

            {/* Registration Steps */}
            <div className="space-y-3 pt-4">
              <div className={`flex items-center gap-3 ${currentStep >= 1 ? 'text-[#64ffda]' : 'text-[#8892b0]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 1 ? 'border-[#64ffda] bg-[#64ffda]/20' : 'border-[#8892b0]'}`}>
                  {currentStep > 1 ? <Check className="w-5 h-5" /> : '1'}
                </div>
                <span className="font-medium">Account & Personal Info</span>
              </div>
              <div className={`flex items-center gap-3 ${currentStep >= 2 ? 'text-[#64ffda]' : 'text-[#8892b0]'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 2 ? 'border-[#64ffda] bg-[#64ffda]/20' : 'border-[#8892b0]'}`}>
                  {currentStep > 2 ? <Check className="w-5 h-5" /> : '2'}
                </div>
                <span className="font-medium">Contact Details</span>
              </div>
              {role === 'seafarer' && (
                <>
                  <div className={`flex items-center gap-3 ${currentStep >= 3 ? 'text-[#64ffda]' : 'text-[#8892b0]'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 3 ? 'border-[#64ffda] bg-[#64ffda]/20' : 'border-[#8892b0]'}`}>
                      {currentStep > 3 ? <Check className="w-5 h-5" /> : '3'}
                    </div>
                    <span className="font-medium">Identification</span>
                  </div>
                  <div className={`flex items-center gap-3 ${currentStep >= 4 ? 'text-[#64ffda]' : 'text-[#8892b0]'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${currentStep >= 4 ? 'border-[#64ffda] bg-[#64ffda]/20' : 'border-[#8892b0]'}`}>
                      {currentStep > 4 ? <Check className="w-5 h-5" /> : '4'}
                    </div>
                    <span className="font-medium">Professional Details</span>
                  </div>
                </>
              )}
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

      {/* Right Side: Registration Form */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md space-y-6 animate-in slide-in-from-right-10 duration-1000 fade-in py-8">
          
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-6">
            <Compass className="text-[#64ffda] w-8 h-8" />
            <span className="font-bold text-xl text-white">
              Nautical<span className="text-[#64ffda]">Sync</span>
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-[#112240] rounded-full h-2 mb-6">
            <div 
              className="bg-[#64ffda] h-2 rounded-full transition-all duration-500"
              style={{ width: `${getProgress()}%` }}
            />
          </div>

          {/* Role Toggle */}
          <div className="flex gap-2 p-1 bg-[#112240] rounded-lg border border-[#233554]">
            <button
              type="button"
              onClick={() => {
                setRole('seafarer');
                setCurrentStep(1);
              }}
              disabled={currentStep > 1}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-all duration-300 ${
                role === 'seafarer'
                  ? 'bg-[#64ffda] text-[#0a192f] shadow-lg shadow-[#64ffda]/20'
                  : 'text-[#8892b0] hover:text-[#e6f1ff]'
              } ${currentStep > 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Anchor className="w-4 h-4" />
              Seafarer
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('recruiter');
                setCurrentStep(1);
              }}
              disabled={currentStep > 1}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-md font-medium transition-all duration-300 ${
                role === 'recruiter'
                  ? 'bg-[#64ffda] text-[#0a192f] shadow-lg shadow-[#64ffda]/20'
                  : 'text-[#8892b0] hover:text-[#e6f1ff]'
              } ${currentStep > 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Briefcase className="w-4 h-4" />
              Employer
            </button>
          </div>

          {/* Form Header */}
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-1">
              {currentStep === 1 && 'Create Your Account'}
              {currentStep === 2 && 'Contact Information'}
              {currentStep === 3 && 'Identification Documents'}
              {currentStep === 4 && 'Professional Details'}
            </h3>
            <p className="text-[#8892b0] text-sm">
              Step {currentStep} of {role === 'seafarer' ? '4' : '2'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* STEP 1: Account & Personal Info */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      First Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                          validationErrors.firstName ? 'border-red-500' : 'border-[#233554]'
                        }`}
                        placeholder="John"
                      />
                    </div>
                    {validationErrors.firstName && (
                      <p className="text-red-400 text-xs mt-1">{validationErrors.firstName}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      Last Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                          validationErrors.lastName ? 'border-red-500' : 'border-[#233554]'
                        }`}
                        placeholder="Doe"
                      />
                    </div>
                    {validationErrors.lastName && (
                      <p className="text-red-400 text-xs mt-1">{validationErrors.lastName}</p>
                    )}
                  </div>
                </div>

                {/* Middle Name */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Middle Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="text"
                      name="middleName"
                      value={formData.middleName}
                      onChange={handleInputChange}
                      className="w-full pl-11 pr-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.email ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="john.doe@example.com"
                    />
                  </div>
                  {validationErrors.email && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
                  )}
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Date of Birth *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                      max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.dateOfBirth ? 'border-red-500' : 'border-[#233554]'
                      }`}
                    />
                  </div>
                  {validationErrors.dateOfBirth && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.dateOfBirth}</p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Gender *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-[#112240] border rounded-lg text-white focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                      validationErrors.gender ? 'border-red-500' : 'border-[#233554]'
                    }`}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {validationErrors.gender && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.gender}</p>
                  )}
                </div>

                {/* Nationality */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Nationality *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="text"
                      name="nationality"
                      value={formData.nationality}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.nationality ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="e.g., American, British, Nigerian"
                    />
                  </div>
                  {validationErrors.nationality && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.nationality}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-12 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.password ? 'border-red-500' : 'border-[#233554]'
                      }`}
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
                  {validationErrors.password && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.password}</p>
                  )}
                  
                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex-1 h-2 bg-[#112240] rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                            style={{ width: `${(passwordStrength.strength / 5) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-[#8892b0]">{passwordStrength.label}</span>
                      </div>
                      <p className="text-xs text-[#8892b0]">
                        Use 6+ characters with a mix of letters, numbers & symbols
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-12 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.confirmPassword ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8892b0] hover:text-[#64ffda] transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {validationErrors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.confirmPassword}</p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Contact Information */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.phone ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  {validationErrors.phone && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.phone}</p>
                  )}
                </div>

                {/* Street Address */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Street Address
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                    placeholder="123 Main Street"
                  />
                </div>

                {/* City and State */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.city ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="New York"
                    />
                    {validationErrors.city && (
                      <p className="text-red-400 text-xs mt-1">{validationErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      State/Province
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                      placeholder="NY"
                    />
                  </div>
                </div>

                {/* Country and Zip Code */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.country ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="United States"
                    />
                    {validationErrors.country && (
                      <p className="text-red-400 text-xs mt-1">{validationErrors.country}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                      Zip/Postal Code
                    </label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                      placeholder="10001"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Seafarer Identification (Seafarer Only) */}
            {currentStep === 3 && role === 'seafarer' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Seaman Book Number */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Seaman Book Number *
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="text"
                      name="seamanBookNumber"
                      value={formData.seamanBookNumber}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.seamanBookNumber ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="SB123456789"
                    />
                  </div>
                  {validationErrors.seamanBookNumber && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.seamanBookNumber}</p>
                  )}
                </div>

                {/* Passport Number */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Passport Number *
                  </label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="text"
                      name="passportNumber"
                      value={formData.passportNumber}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.passportNumber ? 'border-red-500' : 'border-[#233554]'
                      }`}
                      placeholder="A12345678"
                    />
                  </div>
                  {validationErrors.passportNumber && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.passportNumber}</p>
                  )}
                </div>

                {/* Passport Expiry Date */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Passport Expiry Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <input
                      type="date"
                      name="passportExpiry"
                      value={formData.passportExpiry}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.passportExpiry ? 'border-red-500' : 'border-[#233554]'
                      }`}
                    />
                  </div>
                  {validationErrors.passportExpiry && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.passportExpiry}</p>
                  )}
                  <p className="text-xs text-[#8892b0] mt-1">
                    Must be valid for at least 6 months
                  </p>
                </div>
              </div>
            )}

            {/* STEP 4: Professional Details (Seafarer Only) */}
            {currentStep === 4 && role === 'seafarer' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Rank */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Rank/Position *
                  </label>
                  <div className="relative">
                    <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8892b0]" />
                    <select
                      name="rank"
                      value={formData.rank}
                      onChange={handleInputChange}
                      className={`w-full pl-11 pr-4 py-3 bg-[#112240] border rounded-lg text-white focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all ${
                        validationErrors.rank ? 'border-red-500' : 'border-[#233554]'
                      }`}
                    >
                      <option value="">Select Your Rank</option>
                      <option value="Master">Master</option>
                      <option value="Chief Engineer">Chief Engineer</option>
                      <option value="Deck Officer">Deck Officer</option>
                      <option value="Engineer Officer">Engineer Officer</option>
                      <option value="Rating">Rating</option>
                      <option value="Catering">Catering</option>
                      <option value="Cadet">Cadet</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  {validationErrors.rank && (
                    <p className="text-red-400 text-xs mt-1">{validationErrors.rank}</p>
                  )}
                </div>

                {/* Years of Experience */}
                <div>
                  <label className="block text-sm font-medium text-[#ccd6f6] mb-2">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleInputChange}
                    min="0"
                    max="50"
                    className="w-full px-4 py-3 bg-[#112240] border border-[#233554] rounded-lg text-white placeholder-[#8892b0] focus:outline-none focus:border-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20 transition-all"
                    placeholder="e.g., 5"
                  />
                  <p className="text-xs text-[#8892b0] mt-1">
                    Total years of sea service
                  </p>
                </div>

                {/* Terms and Conditions */}
                <div className="flex items-start gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (error && e.target.checked) setError('');
                    }}
                    className="mt-1 w-4 h-4 rounded border-[#233554] bg-[#112240] text-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20"
                  />
                  <label htmlFor="terms" className="text-sm text-[#8892b0]">
                    I agree to the{' '}
                    <Link href="/terms" className="text-[#64ffda] hover:underline">
                      Terms and Conditions
                    </Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-[#64ffda] hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>
              </div>
            )}

            {/* Terms for Recruiter (Step 2 is final for recruiters) */}
            {currentStep === 4 && role === 'recruiter' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={acceptedTerms}
                    onChange={(e) => {
                      setAcceptedTerms(e.target.checked);
                      if (error && e.target.checked) setError('');
                    }}
                    className="mt-1 w-4 h-4 rounded border-[#233554] bg-[#112240] text-[#64ffda] focus:ring-2 focus:ring-[#64ffda]/20"
                  />
                  <label htmlFor="terms" className="text-sm text-[#8892b0]">
                    I agree to the{' '}
                    <Link href="/terms" className="text-[#64ffda] hover:underline">
                      Terms and Conditions
                    </Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-[#64ffda] hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 pt-2">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 bg-[#112240] border border-[#233554] text-[#ccd6f6] py-3 px-6 rounded-lg font-semibold hover:border-[#64ffda] hover:text-[#64ffda] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </button>
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 bg-[#64ffda] text-[#0a192f] py-3 px-6 rounded-lg font-semibold hover:bg-[#52d4c2] transition-all duration-300 shadow-lg shadow-[#64ffda]/20 hover:shadow-[#64ffda]/40 flex items-center justify-center gap-2"
                >
                  Continue
                  <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#64ffda] text-[#0a192f] py-3 px-6 rounded-lg font-semibold hover:bg-[#52d4c2] transition-all duration-300 shadow-lg shadow-[#64ffda]/20 hover:shadow-[#64ffda]/40 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Login Link */}
          <div className="text-center pt-4">
            <p className="text-[#8892b0]">
              Already have an account?{' '}
              <Link
                href="/login"
                className="text-[#64ffda] hover:underline font-medium transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}