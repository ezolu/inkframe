import { Field, FileUpload } from "@ezolu/inkframe-react";

export default function States() {
  return (
    <Field label="Documents">
      <FileUpload
        name="documents"
        multiple
        defaultFiles={[
          { name: "lease-2026.pdf", state: "waiting" },
          { name: "floor-plan.png", state: "uploading", progress: 40 },
          { name: "insurance.pdf", state: "complete" },
          {
            name: "site-video.mov",
            state: "rejected",
            message: "Choose a PDF or PNG of up to 2 MB",
          },
          { name: "invoice-march.pdf", state: "failed", message: "The connection was lost" },
        ]}
      />
    </Field>
  );
}
