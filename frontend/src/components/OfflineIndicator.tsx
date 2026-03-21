import { useEffect } from "react";
import { useOnlineStatus } from "@/hooks/use-polish";
import { useToast } from "@/hooks/use-toast";

const OfflineIndicator = () => {
  const online = useOnlineStatus();
  const { toast } = useToast();

  useEffect(() => {
    if (!online) {
      toast({
        title: "You're offline",
        description: "Check your connection. Some features may be unavailable.",
        variant: "destructive",
      });
    }
  }, [online, toast]);

  return null;
};

export default OfflineIndicator;
