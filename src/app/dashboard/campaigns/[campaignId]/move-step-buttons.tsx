"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/toast";
import { moveCampaignStep } from "../actions";

interface Props {
  stepId: string;
  campaignId: string;
  isFirst: boolean;
  isLast: boolean;
}

export function MoveStepButtons({ stepId, campaignId, isFirst, isLast }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function move(direction: "up" | "down") {
    const formData = new FormData();
    formData.set("id", stepId);
    formData.set("campaign_id", campaignId);
    formData.set("direction", direction);
    startTransition(async () => {
      const result = await moveCampaignStep(formData);
      if (!result.ok) {
        toast({
          description: result.error ?? "Couldn't reorder.",
          variant: "destructive",
        });
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        onClick={() => move("up")}
        disabled={pending || isFirst}
        aria-label="Move step up"
      >
        <ChevronUp className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        onClick={() => move("down")}
        disabled={pending || isLast}
        aria-label="Move step down"
      >
        <ChevronDown className="h-4 w-4" />
      </Button>
    </div>
  );
}
