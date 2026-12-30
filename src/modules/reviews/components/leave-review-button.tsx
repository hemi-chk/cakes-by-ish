"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

import { ReviewForm } from "./review-form";

/** "Leave a review" button that opens the form in a dialog. A fresh form each time it opens. */
export function LeaveReviewButton() {
  const [opens, setOpens] = useState(0);

  return (
    <Dialog onOpenChange={(open) => open && setOpens((n) => n + 1)}>
      <DialogTrigger asChild>
        <Button>Leave a review</Button>
      </DialogTrigger>
      <DialogContent>
        <ReviewForm key={opens} />
      </DialogContent>
    </Dialog>
  );
}
