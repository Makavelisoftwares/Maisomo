"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export const Editor = ({ onChange, value }) => (
  <div className="editor">
    <ReactQuill
      theme="snow"
      useSemanticHTML={false}
      value={value ?? ""}
      onChange={onChange}
    />
  </div>
);
