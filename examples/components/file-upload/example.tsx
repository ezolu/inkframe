import { Field, FileUpload, type UploadJob } from "@ezolu/inkframe-react";

const tried = new Set<string>();

// A simulated upload: your app sends the file instead. A file named "unstable"
// fails the first time, to show a retry.
function upload({ name, progress }: UploadJob): Promise<void> {
  return new Promise((resolve, reject) => {
    let done = 0;
    const step = setInterval(() => {
      done += 25;
      if (done < 100) return progress(done);
      clearInterval(step);
      if (name.includes("unstable") && !tried.has(name)) {
        tried.add(name);
        reject(new Error("The connection was lost"));
      } else resolve();
    }, 300);
  });
}

export default function Example() {
  return (
    <Field label="Receipts" help="PDF or PNG, up to 2 MB each">
      <FileUpload
        name="receipts"
        multiple
        accept=".pdf,.png"
        maxSize={2_000_000}
        labels={{ rejected: "Choose a PDF or PNG of up to 2 MB" }}
        upload={upload}
      />
    </Field>
  );
}
