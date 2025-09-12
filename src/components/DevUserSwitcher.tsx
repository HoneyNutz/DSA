"use client";

import React, { useState, useEffect } from 'react';

interface DevProfile {
  id: string;
  email: string;
  name: string;
  roles: string[];
  groups: string[];
  office?: string;
  description: string;
}

interface DevUserSwitcherProps {
  className?: string;
}

const DevUserSwitcher: React.FC<DevUserSwitcherProps> = ({ className = "" }) => {
  const [profiles, setProfiles] = useState<Record<string, DevProfile>>({});
  const [currentProfile, setCurrentProfile] = useState<string>('system_admin');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Ensure this only renders on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && process.env.NODE_ENV === 'development') {
      fetchProfiles();
      // Check for existing profile cookie
      const savedProfile = getCookie('dev-user-profile');
      if (savedProfile) {
        setCurrentProfile(savedProfile);
      }
    }
  }, [isClient]);

  // Only show in development and after client hydration
  if (!isClient || process.env.NODE_ENV !== 'development') {
    return null;
  }

  const fetchProfiles = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:8000'}/api/dev/profiles`);
      if (response.ok) {
        const data = await response.json();
        setProfiles(data);
      } else {
        console.error('Failed to fetch profiles:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Failed to fetch dev profiles:', error);
    }
  };

  const switchProfile = async (profileId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:8000'}/api/dev/switch-profile/${profileId}`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        setCurrentProfile(profileId);
        setIsOpen(false);
        // Reload page to apply new profile
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to switch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };

  const currentProfileData = profiles[currentProfile];

  return (
    <div className={`fixed top-4 right-4 z-40 ${className}`}>
      {/* Collapsed state - minimal footprint */}
      {!isOpen && (
        <div className="bg-yellow-400 hover:bg-yellow-500 transition-colors rounded-full p-2 shadow-md cursor-pointer" onClick={() => setIsOpen(true)}>
          <div className="flex items-center space-x-1">
            <div className="h-3 w-3 bg-white rounded-full flex items-center justify-center">
              <span className="text-xs text-yellow-600 font-bold">U</span>
            </div>
            <span className="text-xs font-semibold text-white">DEV</span>
          </div>
        </div>
      )}

      {/* Expanded state - full switcher */}
      {isOpen && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-xl p-3 min-w-[280px] max-w-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-xs text-white font-bold">U</span>
              </div>
              <span className="text-xs font-semibold text-gray-700">Development Mode</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 text-sm"
            >
              ✕
            </button>
          </div>

          <div className="relative">
            <div className="mb-2 p-2 bg-gray-50 rounded text-sm">
              <div className="flex flex-col">
                <span className="font-medium text-gray-900">
                  {currentProfileData?.name || 'Loading...'}
                </span>
                <span className="text-xs text-gray-500">
                  {currentProfileData?.email}
                </span>
                {currentProfileData && (
                  <div className="mt-1 text-xs text-gray-600">
                    <span className="font-medium">Roles:</span> {currentProfileData.roles.join(', ') || 'None'}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1 max-h-48 overflow-y-auto">
              {Object.entries(profiles).map(([profileId, profile]) => (
                <button
                  key={profileId}
                  onClick={() => switchProfile(profileId)}
                  disabled={loading}
                  className={`w-full text-left p-2 rounded text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 ${
                    profileId === currentProfile 
                      ? 'bg-blue-100 border border-blue-300' 
                      : 'bg-gray-50 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <span className="font-medium text-gray-900 text-sm">
                        {profile.name}
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {profile.roles.slice(0, 2).map((role) => (
                          <span
                            key={role}
                            className="inline-block px-1.5 py-0.5 text-xs bg-blue-100 text-blue-800 rounded"
                          >
                            {role}
                          </span>
                        ))}
                        {profile.roles.length > 2 && (
                          <span className="text-xs text-gray-500">+{profile.roles.length - 2}</span>
                        )}
                      </div>
                    </div>
                    {profileId === currentProfile && (
                      <div className="text-blue-600 text-xs">✓</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="mt-2 text-xs text-gray-600 text-center">
              Switching profile...
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DevUserSwitcher;
