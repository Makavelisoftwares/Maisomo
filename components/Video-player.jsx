"use client";

import { useEffect, useState } from "react";
import ReactPlayer from "react-player";

export const VideoPlayer = ({ value }) => {
  const [isMounted, setisMounted] = useState(false);
  useEffect(() => {
    setisMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="video">
      <ReactPlayer width="100%" controls url={value} />
    </div>
  );
};
