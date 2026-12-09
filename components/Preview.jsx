"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.bubble.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export const Preview = ({ value }) => (
  <div className="preview">
    <ReactQuill theme="bubble" value={value ?? ""} readOnly useSemanticHTML={false} />
  </div>
);
