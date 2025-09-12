import { useMemo } from "react";

// Mock user data - in production this would come from auth context/JWT
interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
  groups: string[];
}

interface DSAForPermissions {
  status: string;
  submitting_office?: string | null;
  created_by?: string | null;
  owners?: string[] | null;
}

interface DSAPermissions {
  canEdit: boolean;
  canCreateVersion: boolean;
  canDelete: boolean;
  canManageDocuments: boolean;
}

import { getDevUserConfig } from "@/lib/devConfig";

// Get development user configuration from environment variables
const devConfig = getDevUserConfig();
const mockUser: User = {
  id: devConfig.sub,
  email: devConfig.email,
  name: devConfig.name,
  roles: devConfig.roles,
  groups: devConfig.groups
};

export function useCurrentUser(): User {
  return mockUser;
}

export function useDSAPermissions(dsa: DSAForPermissions): DSAPermissions {
  const user = useCurrentUser();

  return useMemo(() => {
    // System administrators can do everything
    if (user.roles.includes("system_admin")) {
      return {
        canEdit: true,
        canCreateVersion: true,
        canDelete: true,
        canManageDocuments: true,
      };
    }

    // Content authors can edit their own submissions
    const isOwner = dsa.created_by === user.id;
    const isContentAuthor = user.roles.includes("content_author");
    const isGroupAdmin = user.roles.includes("group_admin");
    
    // Check if user is listed as an owner by email
    const isEmailOwner = dsa.owners && dsa.owners.includes(user.email);
    
    // Check if user's group matches the submitting office
    const hasOfficeAccess = dsa.submitting_office && 
      user.groups.some(group => 
        group.toLowerCase().replace(/[^a-z0-9]/g, '_') === 
        dsa.submitting_office?.toLowerCase().replace(/[^a-z0-9]/g, '_')
      );

    // TODO: Check permission groups for parties and categories access
    // This would require fetching user's permission groups from backend
    // For now, using basic office/group matching

    // Can't edit closed/terminated DSAs unless system admin
    const isEditable = !["closed", "terminated", "expired"].includes(dsa.status);

    const canEdit = isEditable && (
      isOwner || 
      isEmailOwner ||
      (isContentAuthor && hasOfficeAccess) ||
      (isGroupAdmin && hasOfficeAccess)
    );

    const canCreateVersion = canEdit && isContentAuthor;
    const canDelete = isOwner || (isGroupAdmin && hasOfficeAccess);
    const canManageDocuments = canEdit;

    return {
      canEdit: Boolean(canEdit),
      canCreateVersion: Boolean(canCreateVersion),
      canDelete: Boolean(canDelete),
      canManageDocuments: Boolean(canManageDocuments),
    };
  }, [user, dsa]);
}

export function hasRole(role: string): boolean {
  const user = useCurrentUser();
  return user.roles.includes(role);
}

export function hasGroup(group: string): boolean {
  const user = useCurrentUser();
  return user.groups.includes(group);
}
