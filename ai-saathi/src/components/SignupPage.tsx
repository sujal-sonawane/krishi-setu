import React, { useState } from "react";
import { Language } from "../types";
import { authService } from "../services/authService";

interface SignupPageProps {
  onNavigateLogin: () => void;
  onSignupSuccess: (name: string, language: Language) => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onNavigateLogin, onSignupSuccess }) => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [location, setLocation] = useState("");
  const [language, setLanguage] = useState<Language>("marathi");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Please enter your full name.";
    }

    if (!/^\d{10}$/.test(phone)) {
      newErrors.phone = "Please enter a valid 10-digit mobile number.";
    }

    if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setIsSubmitting(true);
    try {
      const user = await authService.signUp({
        name,
        mobileNumber: phone,
        password,
        preferredWebsiteLanguage: language,
        preferredAiLanguage: language,
        district: location,
        state: "Maharashtra" // Defaulting to Maharashtra or leaving empty if not provided
      });
      onSignupSuccess(user.name, user.preferredWebsiteLanguage);
    } catch (err) {
      setErrors({ form: "Something went wrong. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f3] flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans text-[#1b1c19]">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-[#c1c9be]/50 p-6 sm:p-8">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-[#164525] rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <span className="material-symbols-outlined text-[#a1d4a8] text-4xl">agriculture</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#164525] mb-2 tracking-tight">
            KRISHI SETU
          </h1>
          <h2 className="text-xl font-bold text-[#1b1c19] mb-3">
            Create your Krishi Setu account
          </h2>
          <p className="text-sm text-[#414941] max-w-xs mx-auto leading-relaxed">
            Get farming information, schemes, crop guidance and local updates in your language.
          </p>
        </div>

        {/* Global Error */}
        {errors.form && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-start gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errors.form}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          
          {/* Full Name */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className={`w-full bg-[#f5f4ee] border ${errors.name ? 'border-red-400' : 'border-[#c1c9be]'} rounded-xl p-3.5 text-[#1b1c19] placeholder-[#414941]/60 focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all`}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-error" : undefined}
            />
            {errors.name && <p id="name-error" className="mt-1.5 text-sm text-red-600 font-medium">{errors.name}</p>}
          </div>

          {/* Mobile Number */}
          <div>
            <label htmlFor="mobile" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Mobile Number
            </label>
            <div className="flex">
              <span className="inline-flex items-center justify-center px-4 bg-[#e3e3dd] border border-r-0 border-[#c1c9be] rounded-l-xl text-[#414941] font-bold">
                +91
              </span>
              <input
                id="mobile"
                type="tel"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setPhone(val);
                }}
                placeholder="Enter 10-digit mobile number"
                className={`w-full bg-[#f5f4ee] border ${errors.phone ? 'border-red-400' : 'border-[#c1c9be]'} rounded-r-xl p-3.5 text-[#1b1c19] placeholder-[#414941]/60 focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all`}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
              />
            </div>
            {errors.phone && <p id="phone-error" className="mt-1.5 text-sm text-red-600 font-medium">{errors.phone}</p>}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Create a password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className={`w-full bg-[#f5f4ee] border ${errors.password ? 'border-red-400' : 'border-[#c1c9be]'} rounded-xl p-3.5 pr-12 text-[#1b1c19] placeholder-[#414941]/60 focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all`}
                aria-invalid={!!errors.password}
                aria-describedby="password-hint"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#414941] hover:text-[#164525] focus:outline-none rounded-full"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
            {errors.password 
              ? <p id="password-error" className="mt-1.5 text-sm text-red-600 font-medium">{errors.password}</p>
              : <p id="password-hint" className="mt-1.5 text-xs text-[#414941] flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-green-600">check_circle</span> 
                  At least 8 characters
                </p>
            }
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Re-enter password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className={`w-full bg-[#f5f4ee] border ${errors.confirmPassword ? 'border-red-400' : 'border-[#c1c9be]'} rounded-xl p-3.5 pr-12 text-[#1b1c19] placeholder-[#414941]/60 focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all`}
                aria-invalid={!!errors.confirmPassword}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#414941] hover:text-[#164525] focus:outline-none rounded-full"
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                <span className="material-symbols-outlined text-[20px]">
                  {showConfirmPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1.5 text-sm text-red-600 font-medium">{errors.confirmPassword}</p>}
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Village / Location <span className="text-[#414941] font-normal text-xs">(Optional)</span>
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter village or location"
              className="w-full bg-[#f5f4ee] border border-[#c1c9be] rounded-xl p-3.5 text-[#1b1c19] placeholder-[#414941]/60 focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all"
            />
          </div>

          {/* Language Selection */}
          <div className="pt-2">
            <label htmlFor="language" className="block text-sm font-bold text-[#1b1c19] mb-1.5">
              Choose your language
            </label>
            <div className="relative">
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full bg-[#f5f4ee] border border-[#c1c9be] rounded-xl p-3.5 text-[#1b1c19] font-medium focus:outline-none focus:ring-2 focus:ring-[#164525]/30 focus:border-[#164525] transition-all appearance-none pr-10 cursor-pointer"
              >
                <option value="english">English</option>
                <option value="hindi">हिन्दी (Hindi)</option>
                <option value="marathi">मराठी (Marathi)</option>
                <option value="gujarati">ગુજરાતી (Gujarati)</option>
                <option value="punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                <option value="tamil">தமிழ் (Tamil)</option>
                <option value="telugu">తెలుగు (Telugu)</option>
                <option value="kannada">ಕನ್ನಡ (Kannada)</option>
                <option value="bengali">বাংলা (Bengali)</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <span className="material-symbols-outlined text-[#414941]">expand_more</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-6 bg-[#164525] hover:bg-[#164525]/90 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-md active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <div className="mt-8 text-center space-y-4">
          <p className="text-sm text-[#414941]">
            Already have an account?{" "}
            <button 
              onClick={onNavigateLogin}
              className="font-bold text-[#486730] hover:text-[#164525] hover:underline focus:outline-none transition-colors"
            >
              Log in
            </button>
          </p>
          
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#414941] bg-[#f5f4ee] p-2 rounded-lg">
            <span className="material-symbols-outlined text-[14px] text-[#486730]">shield</span>
            Your information is used only to provide Krishi Setu services.
          </div>
        </div>

      </div>
    </div>
  );
};
