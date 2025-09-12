// Development configuration for frontend
// This allows configuring the mock user via environment variables

interface DevUserConfig {
  email: string;
  sub: string;
  name: string;
  roles: string[];
  groups: string[];
}

function getDevUserConfig(): DevUserConfig {
  // Default values that match backend defaults
  const defaultConfig: DevUserConfig = {
    email: "admin@dsa-platform.gov",
    sub: "system-admin-001", 
    name: "System Administrator",
    roles: ["system_admin", "content_author", "group_admin"],
    groups: ["admin_group", "bureau_consular_affairs"]
  };

  // In Next.js, only NEXT_PUBLIC_ env vars are available in the browser
  // For development, we can use these or fall back to defaults
  if (typeof window !== 'undefined') {
    // Client-side: use defaults or any NEXT_PUBLIC_ vars if needed
    return {
      email: process.env.NEXT_PUBLIC_DEV_USER_EMAIL || defaultConfig.email,
      sub: process.env.NEXT_PUBLIC_DEV_USER_SUB || defaultConfig.sub,
      name: process.env.NEXT_PUBLIC_DEV_USER_NAME || defaultConfig.name,
      roles: process.env.NEXT_PUBLIC_DEV_USER_ROLES?.split(',').map(r => r.trim()) || defaultConfig.roles,
      groups: process.env.NEXT_PUBLIC_DEV_USER_GROUPS?.split(',').map(g => g.trim()) || defaultConfig.groups,
    };
  }

  // Server-side: can access all env vars
  return {
    email: process.env.DEV_USER_EMAIL || defaultConfig.email,
    sub: process.env.DEV_USER_SUB || defaultConfig.sub,
    name: process.env.DEV_USER_NAME || defaultConfig.name,
    roles: process.env.DEV_USER_ROLES?.split(',').map(r => r.trim()) || defaultConfig.roles,
    groups: process.env.DEV_USER_GROUPS?.split(',').map(g => g.trim()) || defaultConfig.groups,
  };
}

export { getDevUserConfig };
export type { DevUserConfig };
