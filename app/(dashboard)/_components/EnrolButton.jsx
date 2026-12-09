"use client";

import { Button } from "@astryxdesign/core/Button";
import { useToast } from "@astryxdesign/core/Toast";
import axios from "axios";
import { useRouter } from "next/navigation";

export const EnrolButton = ({ userId, courseId, isEnrolled }) => {
  const router = useRouter();
  const toast = useToast();

  const toggleEnrolment = async () => {
    try {
      const response = await axios.post("/api/course/enrol", { userId, courseId });
      toast({ body: response.data.enrolled ? "Enrolled in course" : "Withdrawn from course" });
      router.refresh();
    } catch (error) {
      console.log(error);
      toast({ body: "Could not update your enrolment", type: "error" });
    }
  };

  return (
    <Button
      label={isEnrolled ? "Withdraw" : "Enrol"}
      variant={isEnrolled ? "ghost" : "primary"}
      clickAction={toggleEnrolment}
    />
  );
};
