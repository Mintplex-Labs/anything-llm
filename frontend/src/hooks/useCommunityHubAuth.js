import { useState, useEffect } from "react";
import CommunityHub from "@/models/communityHub";
import useUser from "@/hooks/useUser";
import { PERMISSIONS, userCan } from "@/utils/permissions";

/**
 * Hook to check if the user is authenticated with the community hub by checking
 * the user defined connection key in the settings.
 * @returns {{isAuthenticated: boolean, loading: boolean}} An object containing the authentication status and loading state.
 */
export function useCommunityHubAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const { user } = useUser();
  const canUseHub = userCan(user, PERMISSIONS.communityHubManage);

  useEffect(() => {
    async function checkCommunityHubAuth() {
      // Only someone who can use the Community Hub can read its settings.
      if (!canUseHub) return setLoading(false);
      setLoading(true);
      try {
        const { connectionKey } = await CommunityHub.getSettings();
        setIsAuthenticated(!!connectionKey);
      } catch (error) {
        console.error("Error checking hub auth:", error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    }
    checkCommunityHubAuth();
  }, [canUseHub]);

  return { isAuthenticated, loading };
}
