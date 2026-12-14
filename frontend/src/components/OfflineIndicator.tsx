import { useEffect } from "react";
import { useOnlineStatus } from "@/hooks/use-polish";
import { useToast } from "@/hooks/use-toast";
import { useT } from "@/i18n";

const OfflineIndicator = () => {
  const online = useOnlineStatus();
  const { toast } = useToast();
  const t = useT();

  useEffect(() => {
    if (!online) {
      toast({
        title: t("common.offlineTitle"),
        description: t("common.offlineBody"),
        variant: "destructive",
      });
    }
  }, [online, toast, t]);

  return null;
};

export default OfflineIndicator;
